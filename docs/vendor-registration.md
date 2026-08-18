# Vendor registration and S3 uploads

This branch implements a vendor multi-step registration flow with direct-browser S3 uploads (presigned POST).

Env vars required:
- AWS_S3_BUCKET
- AWS_REGION
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- S3_UPLOAD_PREFIX (optional, defaults to vendor-docs/)

Notes:
- Presigned POSTs are generated server-side and the browser uploads directly to S3.
- Uploaded objects are private; the app stores s3Key and will generate presigned GETs for downloads (not yet implemented).
- Admin can approve/reject vendor registrations at /admin/vendors (requires ADMIN role).
