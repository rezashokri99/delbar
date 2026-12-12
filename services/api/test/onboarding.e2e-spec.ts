import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import Redis from 'ioredis';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ageFromBirthDate } from '@app/shared-types';

/**
 * Full walkthrough of the auth + onboarding flow against the real local
 * Postgres/Redis (docker-compose in infra/docker) — the same integration
 * tested manually during development, now automated and repeatable. Each
 * run uses a fresh random phone number per test and deletes its own user
 * row afterward so repeat runs don't collide or leave debris.
 */
describe('Onboarding flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: Redis;
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = app.get(PrismaService);
    redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6381');
  });

  afterAll(async () => {
    if (createdUserIds.length) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    await redis.quit();
    await app.close();
  });

  function randomIranPhone() {
    const suffix = Math.floor(100000000 + Math.random() * 800000000);
    return `+989${suffix}`;
  }

  function randomDiasporaPhone() {
    const suffix = Math.floor(1000000000 + Math.random() * 8000000000);
    return `+1${suffix}`;
  }

  async function signUpAndGetToken(
    phone: string,
  ): Promise<{ token: string; userId: string }> {
    await request(app.getHttpServer())
      .post('/auth/otp/send')
      .send({ phone })
      .expect(201);

    const code = await redis.get(`otp:code:${phone}`);
    expect(code).toBeTruthy();

    const verifyRes = await request(app.getHttpServer())
      .post('/auth/otp/verify')
      .send({ phone, code })
      .expect(201);

    expect(verifyRes.body.accessToken).toBeTruthy();
    expect(verifyRes.body.isNewUser).toBe(true);
    createdUserIds.push(verifyRes.body.userId);
    return { token: verifyRes.body.accessToken, userId: verifyRes.body.userId };
  }

  it('GET /health reports ok', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('ok');
      });
  });

  it('routes +98 numbers to the Iran OTP provider region and diaspora numbers elsewhere', async () => {
    const { userId: irUserId } = await signUpAndGetToken(randomIranPhone());
    const { userId: diasporaUserId } = await signUpAndGetToken(
      randomDiasporaPhone(),
    );

    const irUser = await prisma.user.findUnique({ where: { id: irUserId } });
    const diasporaUser = await prisma.user.findUnique({
      where: { id: diasporaUserId },
    });

    expect(irUser?.region).toBe('ir');
    expect(diasporaUser?.region).toBe('diaspora');
  });

  it('rejects verifying with the wrong OTP code', async () => {
    const phone = randomIranPhone();
    await request(app.getHttpServer())
      .post('/auth/otp/send')
      .send({ phone })
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/otp/verify')
      .send({ phone, code: '000000' })
      .expect(400);
  });

  it('rejects an onboarding request with no auth token', async () => {
    await request(app.getHttpServer())
      .put('/onboarding/name')
      .send({ firstName: 'Test' })
      .expect(401);
  });

  it('walks a full profile through every onboarding step to active status', async () => {
    const { token, userId } = await signUpAndGetToken(randomIranPhone());
    const auth = `Bearer ${token}`;
    const api = request(app.getHttpServer());

    let progress = (
      await api
        .get('/onboarding/progress')
        .set('Authorization', auth)
        .expect(200)
    ).body;
    expect(progress.currentStep).toBe('name');

    await api
      .put('/onboarding/name')
      .set('Authorization', auth)
      .send({ firstName: 'Leila' })
      .expect(200);

    // Rejects an obviously-under-18 birthday
    await api
      .put('/onboarding/birthday')
      .set('Authorization', auth)
      .send({ year: 1410, month: 1, day: 1, calendar: 'jalali' })
      .expect(400);

    const birthdayRes = await api
      .put('/onboarding/birthday')
      .set('Authorization', auth)
      .send({ year: 1377, month: 11, day: 20, calendar: 'jalali' })
      .expect(200);
    expect(birthdayRes.body.age).toBe(
      ageFromBirthDate(new Date(Date.UTC(1999, 1, 9))),
    );

    await api
      .put('/onboarding/notifications')
      .set('Authorization', auth)
      .send({ pushOptIn: true })
      .expect(200);
    await api
      .put('/onboarding/location')
      .set('Authorization', auth)
      .send({ city: 'Tehran', neighborhood: 'Niavaran' })
      .expect(200);
    await api
      .put('/onboarding/gender')
      .set('Authorization', auth)
      .send({ gender: 'female', seekingGender: ['male'] })
      .expect(200);
    await api
      .put('/onboarding/height')
      .set('Authorization', auth)
      .send({ heightCm: 168 })
      .expect(200);
    await api
      .put('/onboarding/goals')
      .set('Authorization', auth)
      .send({ relationshipGoal: 'long_term', visible: true })
      .expect(200);

    // Rejects a partner-values selection that isn't exactly 3
    await api
      .put('/onboarding/partner-values')
      .set('Authorization', auth)
      .send({ values: ['curiosity'] })
      .expect(400);
    await api
      .put('/onboarding/partner-values')
      .set('Authorization', auth)
      .send({ values: ['curiosity', 'confidence', 'humor'] })
      .expect(200);

    await api
      .put('/onboarding/education')
      .set('Authorization', auth)
      .send({ universityVisible: true, degreeLevelVisible: false })
      .expect(200);
    await api
      .put('/onboarding/job')
      .set('Authorization', auth)
      .send({ workplaceVisible: true, jobTitleVisible: true })
      .expect(200);

    // Rejects an interests selection that isn't exactly 5
    await api
      .put('/onboarding/interests')
      .set('Authorization', auth)
      .send({ interests: ['coffee', 'art'] })
      .expect(400);
    await api
      .put('/onboarding/interests')
      .set('Authorization', auth)
      .send({
        interests: ['coffee', 'art', 'hiking', 'writing', 'photography'],
      })
      .expect(200);

    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    );

    await api
      .post('/onboarding/photos?position=0')
      .set('Authorization', auth)
      .attach('photo', tinyPng, { filename: 'a.png', contentType: 'image/png' })
      .expect(201);

    await api
      .put('/onboarding/prompts')
      .set('Authorization', auth)
      .send({
        prompts: [
          {
            category: 'about_me',
            promptId: 'am2',
            answerText: 'Coffee and a good book',
          },
        ],
      })
      .expect(200);

    // Rejects a made-up prompt id (integrity check against the canonical bank)
    await api
      .put('/onboarding/prompts')
      .set('Authorization', auth)
      .send({
        prompts: [
          {
            category: 'about_me',
            promptId: 'totally-made-up',
            answerText: 'x',
          },
        ],
      })
      .expect(400);

    await api
      .post('/onboarding/voice-prompt/skip')
      .set('Authorization', auth)
      .expect(201);

    progress = (
      await api
        .get('/onboarding/progress')
        .set('Authorization', auth)
        .expect(200)
    ).body;
    expect(progress.currentStep).toBe('verification');

    await api
      .post('/onboarding/verification/selfies')
      .set('Authorization', auth)
      .attach('selfies', tinyPng, {
        filename: '1.png',
        contentType: 'image/png',
      })
      .attach('selfies', tinyPng, {
        filename: '2.png',
        contentType: 'image/png',
      })
      .attach('selfies', tinyPng, {
        filename: '3.png',
        contentType: 'image/png',
      })
      .expect(201)
      .expect(({ body }) => expect(body.status).toBe('approved'));

    const statusRes = await api
      .get('/onboarding/verification/status')
      .set('Authorization', auth)
      .expect(200);
    expect(statusRes.body.userStatus).toBe('active');

    const finalProgress = (
      await api
        .get('/onboarding/progress')
        .set('Authorization', auth)
        .expect(200)
    ).body;
    expect(finalProgress.currentStep).toBe('review');
    expect(finalProgress.completedSteps).toEqual(
      expect.arrayContaining([
        'name',
        'birthday',
        'notifications',
        'location',
        'gender',
        'height',
        'goals',
        'partner-values',
        'education',
        'job',
        'interests',
        'photos',
        'prompts',
        'voice-prompt',
        'verification',
        'review',
      ]),
    );

    const profile = await api
      .get('/onboarding/profile')
      .set('Authorization', auth)
      .expect(200);
    expect(profile.body.firstName).toBe('Leila');
    expect(profile.body.photos).toHaveLength(1);
    expect(profile.body.photos[0].isPrimary).toBe(true);
    expect(profile.body.prompts).toHaveLength(1);

    expect(userId).toBeTruthy(); // sanity: cleanup list is populated
  });
});
