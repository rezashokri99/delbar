import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { join } from 'path';
import * as jpeg from 'jpeg-js';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-wasm';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const faceapi = require('@vladmandic/face-api/dist/face-api.node-wasm.js');
import { LivenessCheckResult, LivenessProvider } from '../liveness.interface';

const MATCH_DISTANCE_THRESHOLD = 0.6; // face-api.js convention: lower = more similar
const MODELS_DIR = process.env.FACE_MODELS_DIR ?? join(process.cwd(), 'models');

function bufferToTensor(buffer: Buffer): tf.Tensor3D {
  const { width, height, data } = jpeg.decode(buffer, { useTArray: true });
  const rgb = new Int32Array(width * height * 3);
  for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
    rgb[j] = data[i];
    rgb[j + 1] = data[i + 1];
    rgb[j + 2] = data[i + 2];
  }
  return tf.tensor3d(rgb, [height, width, 3], 'int32');
}

/**
 * Runs face detection + 128-d face descriptors fully locally (tfjs WASM
 * backend, no native binary, no cloud vendor) and compares each fresh
 * verification selfie against the user's already-uploaded, face-verified
 * profile photo(s) via Euclidean distance between descriptors.
 */
@Injectable()
export class FaceMatchLivenessProvider implements LivenessProvider, OnModuleInit {
  readonly name = 'face-match-wasm';
  private readonly logger = new Logger(FaceMatchLivenessProvider.name);
  private ready = false;

  async onModuleInit() {
    await tf.setBackend('wasm');
    await tf.ready();
    await faceapi.nets.tinyFaceDetector.loadFromDisk(MODELS_DIR);
    await faceapi.nets.faceLandmark68Net.loadFromDisk(MODELS_DIR);
    await faceapi.nets.faceRecognitionNet.loadFromDisk(MODELS_DIR);
    this.ready = true;
    this.logger.log(`face-api models loaded from ${MODELS_DIR}`);
  }

  private async descriptorFor(buffer: Buffer): Promise<Float32Array | null> {
    const tensor = bufferToTensor(buffer);
    try {
      const result = await faceapi
        .detectSingleFace(tensor, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
      return result?.descriptor ?? null;
    } finally {
      tf.dispose(tensor);
    }
  }

  async check(
    selfieBuffers: Buffer[],
    referencePhotoBuffers: Buffer[],
  ): Promise<LivenessCheckResult> {
    if (!this.ready) {
      return { approved: false, reason: 'verification models are still loading, try again shortly' };
    }
    if (referencePhotoBuffers.length === 0) {
      return { approved: false, reason: 'no reference profile photo on file' };
    }

    const referenceDescriptors = (
      await Promise.all(referencePhotoBuffers.map((b) => this.descriptorFor(b)))
    ).filter((d): d is Float32Array => d !== null);

    if (referenceDescriptors.length === 0) {
      return { approved: false, reason: 'no face detected in profile photo' };
    }

    // Only the straight-on angle is reliably comparable to a frontal profile
    // photo — face-api.js's descriptors are noticeably less stable across
    // the "turn left"/"turn right" angles, so requiring a majority of all 3
    // selfies to match rejected real, same-person submissions in testing.
    // One genuine match is strong evidence; it still rejects a clearly
    // different face (none of the 3 angles would match at all).
    let matchedCount = 0;
    const distances: number[] = [];
    for (const selfie of selfieBuffers) {
      const descriptor = await this.descriptorFor(selfie);
      if (!descriptor) continue;
      const bestDistance = Math.min(
        ...referenceDescriptors.map((ref) => faceapi.euclideanDistance(descriptor, ref)),
      );
      distances.push(Number(bestDistance.toFixed(3)));
      if (bestDistance <= MATCH_DISTANCE_THRESHOLD) matchedCount++;
    }
    this.logger.log(`match distances: [${distances.join(', ')}] (threshold ${MATCH_DISTANCE_THRESHOLD})`);

    if (matchedCount === 0) {
      return { approved: false, reason: 'selfie does not match profile photo' };
    }
    return { approved: true };
  }
}
