/** Gerçek bağımlılıkların birleştiği tek yer. */
import * as Crypto from 'expo-crypto';

import { getDatabase } from '../data/db/database';
import { createProductRepository } from '../data/repositories/productRepository';
import { postJson } from './api/apiClient';
import { createRecipeCache } from './recipes/recipeCache';
import { createRecipeService } from './recipes/recipeService';
import { cloudVisionService } from './vision/cloudVisionService';
import type { VisionService } from './vision/visionService';

export const productRepository = createProductRepository(getDatabase, Crypto.randomUUID);
export const recipeService = createRecipeService({
  cache: createRecipeCache(getDatabase),
  hash: (text) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text),
  post: postJson,
});
export const visionService: VisionService = cloudVisionService;
