/** İstek ve yanıt sözleşmeleri. Yanıt şemaları servise biçim olarak verilir. */
import { z } from 'zod';

/** ~6 MB'lık fotoğraf; uygulama zaten 1280 px'e küçültüp gönderir. */
export const ImageRequest = z.object({
  base64: z.string().min(1).max(8_000_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
});
export type ImageRequest = z.infer<typeof ImageRequest>;

export const RecipeRequest = z.object({
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        daysLeft: z.number().int().min(0),
        amount: z.string().max(40).nullable(),
      }),
    )
    .min(1)
    .max(40),
});
export type RecipeRequest = z.infer<typeof RecipeRequest>;

export const ExpiryResponse = z.object({
  rawText: z.string().describe('Etiketteki tarihle ilgili metin, SKT/TETT/ÜT gibi etiketlerle birlikte, görüldüğü gibi'),
  expiryDate: z.string().nullable().describe('Son kullanma tarihi YYYY-MM-DD; okunamıyorsa null'),
  productName: z.string().nullable().describe('Etikette okunan ürün adı, markasız; yoksa null'),
});

export const ProduceResponse = z.object({
  names: z.array(z.string()).describe('Türkçe yaygın ürün adları, en olası önce, en fazla 3; gıda yoksa boş'),
});

export const RecipesResponse = z.object({
  recipes: z.array(
    z.object({
      title: z.string(),
      summary: z.string().describe('Tek cümle'),
      minutes: z.number().int(),
      servings: z.number().int(),
      usedIngredients: z.array(z.string()).describe('Buzdolabı listesindeki adlarla birebir aynı yazım'),
      missingIngredients: z.array(z.string()).describe('Listede olmayan malzemeler; tuz, su, sıvı yağ ve temel baharat yazılmaz'),
      steps: z.array(z.string()),
    }),
  ),
});
