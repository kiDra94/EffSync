-- #174 SR4 (SECURITY_REVIEW.md Vuln 3): uploads kept the type the client
-- sent, so a .txt could be stored as text/html. Every document's type is
-- now the one of its extension (domain/file-type.ts, storedMimeType); a
-- name without a known extension becomes application/octet-stream.
UPDATE "documents"
SET "mime_type" = CASE lower(substring("name" from '\.[^.]+$'))
  WHEN '.pdf' THEN 'application/pdf'
  WHEN '.jpg' THEN 'image/jpeg'
  WHEN '.jpeg' THEN 'image/jpeg'
  WHEN '.png' THEN 'image/png'
  WHEN '.gif' THEN 'image/gif'
  WHEN '.bmp' THEN 'image/bmp'
  WHEN '.webp' THEN 'image/webp'
  WHEN '.doc' THEN 'application/msword'
  WHEN '.docx' THEN 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  WHEN '.odt' THEN 'application/vnd.oasis.opendocument.text'
  WHEN '.rtf' THEN 'application/rtf'
  WHEN '.txt' THEN 'text/plain'
  WHEN '.md' THEN 'text/markdown'
  WHEN '.csv' THEN 'text/csv'
  WHEN '.xls' THEN 'application/vnd.ms-excel'
  WHEN '.xlsx' THEN 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  WHEN '.ppt' THEN 'application/vnd.ms-powerpoint'
  WHEN '.pptx' THEN 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  WHEN '.ods' THEN 'application/vnd.oasis.opendocument.spreadsheet'
  WHEN '.odp' THEN 'application/vnd.oasis.opendocument.presentation'
  ELSE 'application/octet-stream'
END;
