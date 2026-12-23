# Navkar Motors v0.1

## Setup
1. Database: already set up (project navkar-motors). Do not rerun the SQL files.
2. Authentication > Users: add your user. Then run (with your email):
   `insert into staff select id from auth.users where email='you@example.com';`
3. Add shop details in `config.js` (URL and key are filled in).
4. Upload these files (unzipped) to a GitHub repository.
5. Vercel > Add New Project > import the repository. Framework: Other. No build command.

## In this version
Billing, estimates and conversion, credit and payments, products and stock, English/Gujarati, light/dark/system, print/PDF, WhatsApp text, installable PWA, today and month reports, CSV export, purchases, expenses, bill cancellation, customer statements.

## Not yet built
Supplier accounts, detailed reports, dashboard, Excel import, Word/file uploads, percentage discount, previous balance on bill, ledger statements and receipts, drafts, credit note documents, estimate statuses/editing, barcode scanning, employee roles, audit screen, backups/restore, desktop installer, settings screen.

Server error messages are in English. Have a Gujarati speaker check the wording.
Back up your data: check what your Supabase plan includes. Test with sample data before real use.
