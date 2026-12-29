/** Gerçek bağımlılıkların birleştiği tek yer. */
import * as Crypto from 'expo-crypto';

import { getDatabase } from '../data/db/database';
import { createInstallId } from '../data/installId';
import { createProductRepository } from '../data/repositories/productRepository';
import { postJson, type PostJson } from './api/apiClient';
import { createRecipeCache } from './recipes/recipeCache';
import { createRecipeService } from './recipes/recipeService';
import { canReadLabels, readLabel } from './vision/labelReader';
import { createProduceIdentifier } from './vision/produceIdentifier';
import type { VisionService } from './vision/visionService';

const installId = createInstallId(getDatabase, Crypto.randomUUID);
const post: PostJson = async (path, body, timeoutMs) => postJson(path, body, timeoutMs, await installId());

export const productRepository = createProductRepository(getDatabase, Crypto.randomUUID);
export const recipeService = createRecipeService({
  cache: createRecipeCache(getDatabase),
  hash: (text) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text),
  post,
});
export const visionService: VisionService = {
  canReadLabels,
  readExpiry: readLabel,
  identifyProduce: createProduceIdentifier(post),
};
