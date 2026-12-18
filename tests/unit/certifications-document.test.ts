import test from 'node:test';
import assert from 'node:assert/strict';
import { certificationUpsertSchema } from '../../src/lib/validation/schemas';
import { validateUploadedFile, MAX_CERTIFICATE_UPLOAD_BYTES } from '../../src/lib/storage/validation';
import { mapCertificationRow } from '../../src/lib/services/mappers';

test('certificationUpsertSchema requires only title and rejects unsafe storage paths', () => {
  const minimal = certificationUpsertSchema.parse({
    slug: 'aws-ml-specialty',
    title: 'AWS Machine Learning Specialty',
  });
  assert.equal(minimal.title, 'AWS Machine Learning Specialty');
  assert.equal(minimal.issuer, '');
  assert.equal(minimal.documentPublic, false);
  assert.equal(minimal.documentStoragePath, '');

  assert.throws(() =>
    certificationUpsertSchema.parse({
      slug: 'bad-path',
      title: 'Bad Path Cert',
      documentStoragePath: '../secrets/cert.pdf',
    }),
  );

  const withDoc = certificationUpsertSchema.parse({
    slug: 'pdf-cert',
    title: 'PDF Certificate',
    documentStoragePath: 'certificate/2026/cert-123.pdf',
    documentMimeType: 'application/pdf',
    documentPublic: true,
  });
  assert.equal(withDoc.documentPublic, true);
  assert.equal(withDoc.documentMimeType, 'application/pdf');
});

test('validateUploadedFile enforces 10 MB limit and magic bytes for certificates', () => {
  const pdfMagic = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
  const okPdf = validateUploadedFile({
    bytes: pdfMagic,
    mimeType: 'application/pdf',
    fileName: 'aws-cert.pdf',
    category: 'certificate',
  });
  assert.equal(okPdf.valid, true);

  const tooBig = new Uint8Array(MAX_CERTIFICATE_UPLOAD_BYTES + 1);
  tooBig.set(pdfMagic);
  const rejected = validateUploadedFile({
    bytes: tooBig,
    mimeType: 'application/pdf',
    fileName: 'oversized-cert.pdf',
    category: 'certificate',
  });
  assert.equal(rejected.valid, false);
});

test('mapCertificationRow defaults documentPublic to false and preserves attachment fields', () => {
  const mapped = mapCertificationRow({
    id: '00000000-0000-4000-8000-000000000001',
    slug: 'ml-cert',
    title: 'ML Certificate',
    issuer: '',
    issue_date: '',
    document_storage_path: 'certificate/2026/cert.png',
    document_mime_type: 'image/png',
    document_public: false,
    display_order: 1,
    published: true,
  });
  assert.equal(mapped.documentPublic, false);
  assert.equal(mapped.documentStoragePath, 'certificate/2026/cert.png');
  assert.equal(mapped.documentMimeType, 'image/png');
});
