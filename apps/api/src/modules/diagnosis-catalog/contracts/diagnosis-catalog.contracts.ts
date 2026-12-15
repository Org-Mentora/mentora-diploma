import { z } from 'zod';
import { PageQuerySchema, pageOf } from '#core/contracts/Pagination';
import { type ContractRegistry, moduleRoutes } from '#core/module/ContractRegistry';

export const DiagnosisCatalogEntrySchema = z
  .object({
    code: z.string().meta({ example: 'F41.1' }),
    name: z.string().meta({ example: 'Trastorno de ansiedad generalizada' }),
    category: z.string().meta({ example: 'Trastornos de ansiedad' }),
  })
  .meta({ id: 'DiagnosisCatalogEntryDto' });

export const DiagnosisCatalogPageSchema = pageOf(
  DiagnosisCatalogEntrySchema,
  'DiagnosisCatalogPageDto',
);

export const SearchDiagnosesQuerySchema = PageQuerySchema.extend({
  q: z.string().trim().max(100).optional().meta({ description: 'Name or code fragment' }),
  category: z.string().trim().max(120).optional(),
});

export type DiagnosisCatalogEntryDto = z.infer<typeof DiagnosisCatalogEntrySchema>;
export type DiagnosisCatalogPageDto = z.infer<typeof DiagnosisCatalogPageSchema>;

export function registerDiagnosisCatalogContracts(registry: ContractRegistry): void {
  const route = moduleRoutes(registry, { tags: ['Diagnoses'], auth: true });

  route({
    method: 'get',
    path: '/diagnoses',
    operationId: 'searchDiagnoses',
    summary: 'CU-11 Search the read-only DSM-5 catalog by category and code',
    request: { query: SearchDiagnosesQuerySchema },
    responses: {
      200: { description: 'Matching diagnoses', schema: DiagnosisCatalogPageSchema },
    },
  });
}
