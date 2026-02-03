# File Upload & Payment System Enhancement Plan 📋

**Date:** February 3, 2026  
**Status:** Planning Complete - Ready for Implementation  
**Priority:** HIGH - Commercial Production Requirements  
**Estimated Effort:** 27-38 hours (3-5 days)

---

## 🎯 Business Requirements

User needs a **professional commercial-grade system** with:

1. ✅ **Settings Menu** - Already working with API integration
2. ❌ **File Upload System** - All images must be uploaded to backend
   - Max file size: **50MB**
   - Unique filenames (UUID + timestamp)
   - Stored in backend `/uploads` directory
3. ❌ **Complete Payment Flow**:
   - **Invoice generation** (PDF with branding)
   - **Manual bank transfer** with proof upload
   - **Receipt generation** after approval
   - **Payment verification** rules

---

## 📊 Current State Analysis

### ✅ What's Already Working

| Feature | Status | Details |
|---------|--------|---------|
| Settings API | ✅ Working | `/website-settings` endpoints fully functional |
| Basic Payment Flow | ✅ Working | 3-step flow with base64 proof upload |
| Payment Approval | ✅ Working | SuperAdmin approve/reject with email notifications |
| Company Logo Upload | ✅ Working | File input in CompanyProfilePage |

### ❌ What Needs Implementation

#### 1. File Upload for 10 Pages (14+ Image Fields)

| Page | Module | Fields | Current State | Priority |
|------|--------|--------|---------------|----------|
| **TeamPage** | Team | `photo` | URL string input | HIGH |
| **GalleryPage** | Gallery | `image` | URL string input | HIGH |
| **NewsPage** | News | `image` | URL string input | HIGH |
| **PortfolioPage** | Portfolio | `image`, `gallery[]` | URL string inputs | HIGH |
| **AwardsPage** | Awards | `image` | URL string input | MEDIUM |
| **ServicesPage** | Services | `image` | URL string input | MEDIUM |
| **PartnersPage** | Partners | `logo` | URL string input | MEDIUM |
| **WebsiteSettingsPage** | Settings | `logo`, `favicon` | URL string inputs | HIGH |
| **PaymentAccountsPage** | Payment Accounts | `qrCode` | URL string input | HIGH |
| **CompanyManagementPage** | Companies | `logo` | URL string input | MEDIUM |

**Total:** 10 pages, 14+ fields

#### 2. Backend File Upload Infrastructure

**Currently Missing:**
- ❌ Multer configuration for file handling
- ❌ Unique filename generation (UUID + timestamp)
- ❌ File storage service with cleanup
- ❌ Static file serving endpoint (`/uploads/**`)
- ❌ File validation (type, size, security)
- ❌ Directory structure per module
- ❌ Orphaned file cleanup on delete/update

#### 3. Invoice & Receipt System

**Currently Missing:**
- ❌ Invoice model/schema
- ❌ Invoice generation service
- ❌ PDF generation library integration
- ❌ Auto-invoice on payment creation
- ❌ Receipt generation on approval
- ❌ Download endpoints
- ❌ Professional PDF templates

**Current Payment Flow:**
```
User selects plan → Uploads proof (base64) → SuperAdmin approves → Email sent
```

**Needed Payment Flow:**
```
User selects plan → Invoice generated (PDF) → Downloads invoice
→ Makes bank transfer → Uploads proof (file) 
→ SuperAdmin reviews with invoice → Approves
→ Receipt generated (PDF) → Subscription activated
```

---

## 📋 Implementation Plan

### Phase 1: Backend File Upload Infrastructure ⚡

**Goal:** Setup robust file upload system with validation and cleanup

**Tasks:**
- [ ] Install dependencies:
  ```bash
  npm install --save multer uuid sharp
  npm install --save-dev @types/multer
  ```
- [ ] Create `src/file-upload/` module:
  - [ ] `file-upload.module.ts` - Module configuration
  - [ ] `file-upload.service.ts` - File save/delete/getUrl
  - [ ] `file-upload.interceptor.ts` - Validation interceptor
  - [ ] `multer.config.ts` - Multer configuration
- [ ] Configure multer:
  ```typescript
  {
    storage: diskStorage({
      destination: (req, file, cb) => {
        const dir = `./uploads/${req.module}/${req.companyId}`;
        mkdirSync(dir, { recursive: true });
        cb(null, dir);
      },
      filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}-${Date.now()}${extname(file.originalname)}`;
        cb(null, uniqueName);
      }
    }),
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
      const allowed = /jpeg|jpg|png|gif|webp|svg|pdf/;
      cb(null, allowed.test(extname(file.originalname).toLowerCase()));
    }
  }
  ```
- [ ] Create static file serving in `main.ts`:
  ```typescript
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });
  ```
- [ ] Add cleanup service:
  - [ ] Delete file on record update
  - [ ] Delete file on record delete
  - [ ] Cron job for orphaned files

**Deliverables:**
- File upload infrastructure ready
- Static file serving working
- Validation & cleanup implemented

---

### Phase 2: Update All Modules for File Upload 🔧

**Goal:** Add file upload to all 10 modules

**Pattern for Each Module:**

1. **Update Schema:**
   ```typescript
   // Before: @Prop() image: string;  // URL
   // After:  @Prop() image: string;  // File path
   ```

2. **Add Upload Endpoint:**
   ```typescript
   @Post(':id/upload-image')
   @UseInterceptors(FileInterceptor('image', multerConfig))
   async uploadImage(
     @Param('id') id: string,
     @UploadedFile() file: Express.Multer.File,
   ) {
     const oldImage = await this.service.getImagePath(id);
     if (oldImage) await this.fileService.deleteFile(oldImage);
     const filePath = `/uploads/module/${file.filename}`;
     return this.service.updateImage(id, filePath);
   }
   ```

3. **Add Cleanup on Delete:**
   ```typescript
   async remove(id: string) {
     const record = await this.findOne(id);
     if (record.image) await this.fileService.deleteFile(record.image);
     return this.model.findByIdAndDelete(id);
   }
   ```

**Modules to Update:**

- [ ] **Team Module** (`src/team/`)
  - [ ] Update schema: `photo` field
  - [ ] Add `POST /team/:id/upload-photo`
  - [ ] Cleanup on delete/update
  
- [ ] **Gallery Module** (`src/gallery/`)
  - [ ] Update schema: `image` field
  - [ ] Add `POST /gallery/:id/upload-image`
  - [ ] Cleanup on delete/update

- [ ] **News Module** (`src/news/`)
  - [ ] Update schema: `image` field
  - [ ] Add `POST /news/:id/upload-image`
  - [ ] Cleanup on delete/update

- [ ] **Portfolio Module** (`src/portfolio/`)
  - [ ] Update schema: `image`, `gallery[]` fields
  - [ ] Add `POST /portfolio/:id/upload-image` (main image)
  - [ ] Add `POST /portfolio/:id/upload-gallery` (multiple)
  - [ ] Cleanup on delete/update (including gallery array)

- [ ] **Awards Module** (`src/awards/`)
  - [ ] Update schema: `image` field
  - [ ] Add `POST /awards/:id/upload-image`
  - [ ] Cleanup on delete/update

- [ ] **Services Module** (`src/services/`)
  - [ ] Update schema: `image` field
  - [ ] Add `POST /services/:id/upload-image`
  - [ ] Cleanup on delete/update

- [ ] **Partners Module** (`src/partners/`)
  - [ ] Update schema: `logo` field
  - [ ] Add `POST /partners/:id/upload-logo`
  - [ ] Cleanup on delete/update

- [ ] **Website Settings Module** (`src/website-settings/`)
  - [ ] Update schema: `logo`, `favicon` fields
  - [ ] Add `POST /website-settings/:id/upload-logo`
  - [ ] Add `POST /website-settings/:id/upload-favicon`
  - [ ] Cleanup on update (keep old logo if new fails)

- [ ] **Payment Accounts Module** (`src/payment-accounts/`)
  - [ ] Update schema: `qrCode` field
  - [ ] Add `POST /payment-accounts/:id/upload-qr`
  - [ ] Cleanup on delete/update

- [ ] **Companies Module** (`src/companies/`)
  - [ ] Update schema: `logo` field
  - [ ] Add `POST /companies/:id/upload-logo`
  - [ ] Cleanup on delete/update

**Deliverables:**
- All 10 modules support file upload
- Files stored in `/uploads/{module}/{companyId}/`
- Automatic cleanup on delete/update

---

### Phase 3: Invoice System 💰

**Goal:** Auto-generate professional invoices for payments

**Tasks:**

- [ ] Install PDF library:
  ```bash
  npm install --save pdfkit
  npm install --save-dev @types/pdfkit
  ```

- [ ] Create Invoice module (`src/invoices/`):
  - [ ] `invoice.schema.ts` - Invoice model
  - [ ] `invoice.service.ts` - Business logic
  - [ ] `invoice.controller.ts` - REST endpoints
  - [ ] `invoice.module.ts` - Module configuration

- [ ] **Invoice Schema:**
  ```typescript
  @Schema({ timestamps: true })
  export class Invoice {
    @Prop({ required: true, unique: true })
    invoiceNumber: string; // INV-202602-00001
    
    @Prop({ type: Types.ObjectId, ref: 'Company' })
    companyId: Types.ObjectId;
    
    @Prop({ type: Types.ObjectId, ref: 'Payment' })
    paymentId: Types.ObjectId;
    
    @Prop({ type: Types.ObjectId, ref: 'SubscriptionPlan' })
    subscriptionPlanId: Types.ObjectId;
    
    @Prop([{
      description: String,
      quantity: Number,
      unitPrice: Number,
      amount: Number,
    }])
    items: InvoiceItem[];
    
    @Prop({ required: true })
    subtotal: number;
    
    @Prop({ required: true })
    tax: number;
    
    @Prop({ required: true })
    taxRate: number; // e.g., 11 for 11% PPN
    
    @Prop({ required: true })
    total: number;
    
    @Prop({ default: 'IDR' })
    currency: string;
    
    @Prop({ required: true })
    issueDate: Date;
    
    @Prop({ required: true })
    dueDate: Date; // issueDate + 7 days
    
    @Prop()
    paidDate: Date;
    
    @Prop({ enum: ['pending', 'paid', 'overdue', 'cancelled'], default: 'pending' })
    status: string;
    
    @Prop({ required: true })
    pdfPath: string; // /uploads/invoices/{companyId}/INV-xxx.pdf
    
    @Prop()
    notes: string;
  }
  ```

- [ ] **Invoice Service Methods:**
  - [ ] `generateInvoiceNumber()` - Auto-increment with format `INV-YYYYMM-XXXXX`
  - [ ] `create(paymentId, subscriptionPlanId)` - Create invoice from payment
  - [ ] `generatePDF(invoiceId)` - Generate PDF with template
  - [ ] `findByPayment(paymentId)` - Get invoice for payment
  - [ ] `markAsPaid(invoiceId)` - Update status on payment approval

- [ ] **PDF Template Design:**
  ```
  ┌─────────────────────────────────────────────┐
  │ [Company Logo]        INVOICE #INV-xxx-xxx  │
  │                                             │
  │ From:                    To:                │
  │ Company Name             Client Company     │
  │ Address                  Client Address     │
  │ Email, Phone             Email, Phone       │
  │                                             │
  ├─────────────────────────────────────────────┤
  │ Item Description    Qty    Price    Amount  │
  │ Monthly Subscription 1     50000    50000   │
  │                                             │
  │                          Subtotal:  50000   │
  │                          Tax (11%):  5500   │
  │                          Total:     55500   │
  ├─────────────────────────────────────────────┤
  │ Payment Instructions:                       │
  │ Bank: BCA                                   │
  │ Account: 1234567890                         │
  │ Name: Company Name                          │
  │                                             │
  │ Due Date: 2026-02-10                        │
  └─────────────────────────────────────────────┘
  ```

- [ ] **Invoice Controller:**
  ```typescript
  @Get(':id/download')
  async downloadInvoice(@Param('id') id: string, @Res() res: Response) {
    const invoice = await this.invoiceService.findOne(id);
    res.download(invoice.pdfPath, `Invoice-${invoice.invoiceNumber}.pdf`);
  }
  ```

- [ ] **Integration with Payment:**
  - [ ] Auto-create invoice when payment created
  - [ ] Link invoice to payment record
  - [ ] Return invoice download link in payment response

**Deliverables:**
- Invoice model and service ready
- Professional PDF templates
- Auto-generation on payment creation
- Download endpoints working

---

### Phase 4: Enhanced Payment Flow 💳

**Goal:** Complete payment system with invoice and receipt

**Tasks:**

- [ ] **Update Payment Schema:**
  ```typescript
  @Schema({ timestamps: true })
  export class Payment {
    // ... existing fields
    
    @Prop({ type: Types.ObjectId, ref: 'Invoice' })
    invoiceId: Types.ObjectId; // Link to invoice
    
    @Prop()
    paymentProof: string; // Changed from base64 to file path
    
    @Prop()
    receiptPath: string; // PDF receipt after approval
    
    @Prop({
      amountMatch: Boolean,
      isDuplicate: Boolean,
      warnings: [String],
    })
    verificationNotes: VerificationNotes;
  }
  ```

- [ ] **Replace Base64 with File Upload:**
  ```typescript
  @Post(':id/upload-proof')
  @UseInterceptors(FileInterceptor('proof', multerConfig))
  async uploadProof(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const filePath = `/uploads/payments/${file.filename}`;
    return this.paymentsService.updateProof(id, filePath);
  }
  ```

- [ ] **Payment Creation Flow:**
  ```typescript
  async create(dto: CreatePaymentDto) {
    // 1. Create payment record
    const payment = await this.paymentModel.create(dto);
    
    // 2. Generate invoice
    const invoice = await this.invoiceService.create(
      payment._id,
      dto.subscriptionPlanId,
    );
    
    // 3. Link invoice to payment
    payment.invoiceId = invoice._id;
    await payment.save();
    
    // 4. Return with invoice download link
    return {
      ...payment.toObject(),
      invoiceUrl: `/invoices/${invoice._id}/download`,
    };
  }
  ```

- [ ] **Payment Approval Flow:**
  ```typescript
  async approve(id: string, adminId: string) {
    const payment = await this.findOne(id);
    
    // 1. Mark invoice as paid
    await this.invoiceService.markAsPaid(payment.invoiceId);
    
    // 2. Generate receipt PDF
    const receiptPath = await this.generateReceipt(payment);
    
    // 3. Update payment status
    payment.status = 'approved';
    payment.receiptPath = receiptPath;
    payment.approvedBy = adminId;
    payment.approvedAt = new Date();
    await payment.save();
    
    // 4. Activate subscription
    await this.subscriptionsService.activate(payment.subscriptionId);
    
    // 5. Send email with receipt
    await this.emailService.sendPaymentApproved(payment, receiptPath);
    
    return payment;
  }
  ```

- [ ] **Payment Verification Rules:**
  ```typescript
  async verifyPayment(paymentId: string) {
    const payment = await this.findOne(paymentId);
    const invoice = await this.invoiceService.findOne(payment.invoiceId);
    
    const warnings = [];
    
    // Check amount match
    const amountMatch = payment.amount === invoice.total;
    if (!amountMatch) warnings.push('Amount mismatch with invoice');
    
    // Check duplicate proof (image hash)
    const isDuplicate = await this.checkDuplicateProof(payment.paymentProof);
    if (isDuplicate) warnings.push('Duplicate payment proof detected');
    
    // Check payment date
    const daysSinceInvoice = differenceInDays(payment.createdAt, invoice.issueDate);
    if (daysSinceInvoice > 30) warnings.push('Payment made > 30 days after invoice');
    
    payment.verificationNotes = { amountMatch, isDuplicate, warnings };
    await payment.save();
    
    return payment;
  }
  ```

- [ ] **Receipt PDF Template:**
  ```
  ┌─────────────────────────────────────────────┐
  │ [Company Logo]        RECEIPT #RCP-xxx-xxx  │
  │                                             │
  │ Payment Received                            │
  │                                             │
  │ Date: 2026-02-03                            │
  │ Invoice: INV-202602-00001                   │
  │ Amount: Rp 55,500                           │
  │ Method: Bank Transfer - BCA                 │
  │                                             │
  │ Thank you for your payment!                 │
  │                                             │
  │ Subscription activated until 2026-03-03     │
  └─────────────────────────────────────────────┘
  ```

**Deliverables:**
- Invoice linked to payments
- File upload for payment proofs
- Receipt auto-generated on approval
- Verification rules implemented
- Email with receipt attachment

---

### Phase 5: Frontend File Upload Components 🎨

**Goal:** Reusable file upload UI for all pages

**Tasks:**

- [ ] Install dependencies:
  ```bash
  npm install --save react-dropzone
  ```

- [ ] **Create `FileUpload.tsx` Component:**
  ```typescript
  interface FileUploadProps {
    accept: string; // 'image/*', 'image/png,image/jpeg', '.pdf'
    maxSize: number; // in bytes, default 50MB
    currentFile?: string; // URL of existing file
    onUpload: (file: File) => Promise<void>;
    onRemove?: () => Promise<void>;
    label: string;
    required?: boolean;
  }
  
  Features:
  - Drag & drop zone
  - Click to browse
  - File preview (image/PDF thumbnail)
  - Upload progress bar
  - File size/type validation
  - Error messages
  - Remove button for existing file
  ```

- [ ] **Update 10 Pages:**
  
  **Before (URL input):**
  ```tsx
  <Input
    label="Photo URL"
    value={formData.photo}
    onChange={(e) => setFormData({...formData, photo: e.target.value})}
  />
  ```
  
  **After (File upload):**
  ```tsx
  <FileUpload
    accept="image/*"
    maxSize={50 * 1024 * 1024}
    currentFile={formData.photo}
    label="Photo"
    required
    onUpload={async (file) => {
      const formData = new FormData();
      formData.append('photo', file);
      const result = await teamService.uploadPhoto(teamId, formData);
      setFormData({...formData, photo: result.photo});
    }}
    onRemove={async () => {
      await teamService.removePhoto(teamId);
      setFormData({...formData, photo: undefined});
    }}
  />
  ```

- [ ] **Update Services for Multipart:**
  ```typescript
  class TeamService {
    async uploadPhoto(id: string, formData: FormData): Promise<Team> {
      return apiClient.post(
        `/team/${id}/upload-photo`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            const progress = Math.round((e.loaded * 100) / e.total);
            // Update progress bar
          },
        }
      );
    }
  }
  ```

- [ ] **Pages to Update:**
  1. TeamPage - photo upload
  2. GalleryPage - image upload
  3. NewsPage - image upload
  4. PortfolioPage - image + gallery[] upload (multiple files)
  5. AwardsPage - image upload
  6. ServicesPage - image upload
  7. PartnersPage - logo upload
  8. WebsiteSettingsPage - logo + favicon upload
  9. PaymentAccountsPage - qrCode upload
  10. CompanyManagementPage - logo upload

**Deliverables:**
- Reusable FileUpload component
- All 10 pages using file upload
- Progress indicators
- Error handling
- Preview functionality

---

### Phase 6: Frontend Payment Flow Updates 💸

**Goal:** Complete payment UI with invoice and receipt

**Tasks:**

- [ ] **Update PaymentPage (Admin):**
  ```tsx
  // Step 1: Select Plan
  // ... existing code
  
  // Step 2: Generate & Show Invoice
  useEffect(() => {
    if (selectedPlan) {
      const generateInvoice = async () => {
        const invoice = await paymentsService.generateInvoice(selectedPlan.id);
        setInvoiceUrl(invoice.downloadUrl);
      };
      generateInvoice();
    }
  }, [selectedPlan]);
  
  <div className="invoice-section">
    <h3>Your Invoice</h3>
    <Button onClick={() => window.open(invoiceUrl)}>
      <Download /> Download Invoice
    </Button>
    <p>Please make payment to the account shown in the invoice</p>
  </div>
  
  // Step 3: Upload Proof (Use FileUpload component)
  <FileUpload
    accept="image/*,.pdf"
    maxSize={50 * 1024 * 1024}
    label="Payment Proof"
    required
    onUpload={async (file) => {
      await paymentsService.uploadProof(paymentId, file);
      toast.success('Payment proof uploaded successfully');
    }}
  />
  ```

- [ ] **Update PaymentHistoryPage (Admin):**
  ```tsx
  <Table>
    <TableRow>
      <TableCell>{payment.invoiceNumber}</TableCell>
      <TableCell>{payment.amount}</TableCell>
      <TableCell>
        <Badge variant={statusVariant}>{payment.status}</Badge>
      </TableCell>
      <TableCell>
        <Button onClick={() => downloadInvoice(payment.invoiceId)}>
          Invoice
        </Button>
        {payment.receiptPath && (
          <Button onClick={() => downloadReceipt(payment.id)}>
            Receipt
          </Button>
        )}
      </TableCell>
    </TableRow>
  </Table>
  ```

- [ ] **Update PaymentHistoryPage (SuperAdmin):**
  ```tsx
  <Modal title="Review Payment" open={reviewModalOpen}>
    {/* Invoice Details */}
    <div className="invoice-info">
      <h4>Invoice: {invoice.invoiceNumber}</h4>
      <p>Amount: {formatCurrency(invoice.total)}</p>
      <p>Issued: {formatDate(invoice.issueDate)}</p>
      <Button onClick={() => downloadInvoice(invoice.id)}>
        View Invoice PDF
      </Button>
    </div>
    
    {/* Payment Proof Preview */}
    <div className="proof-preview">
      <h4>Payment Proof</h4>
      {payment.paymentProof.endsWith('.pdf') ? (
        <embed src={payment.paymentProof} width="100%" height="400" />
      ) : (
        <img src={payment.paymentProof} alt="Proof" className="max-w-full" />
      )}
    </div>
    
    {/* Verification Warnings */}
    {payment.verificationNotes?.warnings.length > 0 && (
      <Alert variant="warning">
        <ul>
          {payment.verificationNotes.warnings.map(w => <li>{w}</li>)}
        </ul>
      </Alert>
    )}
    
    {/* Approve/Reject Buttons */}
    <div className="actions">
      <Button variant="success" onClick={() => approvePayment(payment.id)}>
        Approve & Generate Receipt
      </Button>
      <Button variant="danger" onClick={() => rejectPayment(payment.id)}>
        Reject Payment
      </Button>
    </div>
  </Modal>
  ```

**Deliverables:**
- Invoice download before payment
- File upload for proof
- Receipt download after approval
- Proof preview for SuperAdmin
- Verification warnings displayed

---

### Phase 7: Testing & Production Polish ✨

**Goal:** Production-ready with comprehensive testing

**Tasks:**

- [ ] **Backend Tests:**
  ```typescript
  describe('FileUploadService', () => {
    it('should save file with unique name');
    it('should delete file on cleanup');
    it('should reject files > 50MB');
    it('should reject invalid file types');
  });
  
  describe('InvoiceService', () => {
    it('should generate unique invoice numbers');
    it('should create PDF with correct data');
    it('should mark invoice as paid on approval');
  });
  
  describe('PaymentService', () => {
    it('should create payment with invoice');
    it('should verify payment amount');
    it('should detect duplicate proofs');
    it('should generate receipt on approval');
  });
  ```

- [ ] **Frontend Tests:**
  - [ ] FileUpload component (drag & drop, validation, preview)
  - [ ] Upload progress indicator
  - [ ] Large file handling (50MB)
  - [ ] Error states (invalid type, size exceeded)
  - [ ] Payment flow (invoice → proof → receipt)

- [ ] **Security Audit:**
  - [ ] File type validation (magic numbers, not just extension)
  - [ ] Path traversal prevention
  - [ ] Malicious file detection (virus scan?)
  - [ ] Rate limiting on upload endpoints
  - [ ] Authentication on file download
  - [ ] Secure file serving (prevent directory listing)

- [ ] **Performance Optimization:**
  - [ ] Image compression with sharp
  - [ ] Lazy loading for galleries
  - [ ] CDN consideration for static files
  - [ ] Pagination for file listings
  - [ ] Thumbnail generation for images

- [ ] **Load Testing:**
  - [ ] Test with 50MB files
  - [ ] Concurrent uploads
  - [ ] Large number of files in directory
  - [ ] PDF generation under load

- [ ] **Documentation:**
  - [ ] API documentation (Swagger/OpenAPI)
  - [ ] File upload endpoint docs
  - [ ] Invoice/receipt generation docs
  - [ ] Deployment guide:
    - [ ] Create uploads directory structure
    - [ ] Set permissions (chmod 755)
    - [ ] Configure nginx/apache for static files
    - [ ] Backup strategy for uploads
  - [ ] User guide:
    - [ ] How to upload files
    - [ ] How to download invoice
    - [ ] Payment process

**Deliverables:**
- Comprehensive test coverage
- Security hardening complete
- Performance optimized
- Documentation ready
- Deployment guide

---

## 📁 Directory Structure

### Backend
```
be-api-admin-compro/
├── src/
│   ├── file-upload/
│   │   ├── file-upload.module.ts
│   │   ├── file-upload.service.ts
│   │   ├── file-upload.interceptor.ts
│   │   └── multer.config.ts
│   ├── invoices/
│   │   ├── schemas/invoice.schema.ts
│   │   ├── invoices.service.ts
│   │   ├── invoices.controller.ts
│   │   └── invoices.module.ts
│   ├── team/
│   │   ├── team.controller.ts (+ upload endpoint)
│   │   └── team.service.ts (+ cleanup logic)
│   └── ... (other modules)
└── uploads/
    ├── team/
    │   └── {companyId}/
    ├── gallery/
    │   └── {companyId}/
    ├── news/
    │   └── {companyId}/
    ├── portfolio/
    │   └── {companyId}/
    ├── awards/
    │   └── {companyId}/
    ├── services/
    │   └── {companyId}/
    ├── partners/
    │   └── {companyId}/
    ├── settings/
    │   └── {companyId}/
    ├── payment-accounts/
    │   └── {companyId}/
    ├── companies/
    │   └── {companyId}/
    ├── payments/
    │   └── {companyId}/
    ├── invoices/
    │   └── {companyId}/
    └── receipts/
        └── {companyId}/
```

### Frontend
```
fe-website-admin-compro/
├── src/
│   ├── components/
│   │   └── common/
│   │       └── FileUpload.tsx (NEW)
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── TeamPage.tsx (UPDATED)
│   │   │   ├── GalleryPage.tsx (UPDATED)
│   │   │   ├── NewsPage.tsx (UPDATED)
│   │   │   ├── PortfolioPage.tsx (UPDATED)
│   │   │   ├── AwardsPage.tsx (UPDATED)
│   │   │   ├── ServicesPage.tsx (UPDATED)
│   │   │   ├── PartnersPage.tsx (UPDATED)
│   │   │   ├── WebsiteSettingsPage.tsx (UPDATED)
│   │   │   ├── PaymentPage.tsx (UPDATED)
│   │   │   └── PaymentHistoryPage.tsx (UPDATED)
│   │   └── superadmin/
│   │       ├── PaymentAccountsPage.tsx (UPDATED)
│   │       ├── CompanyManagementPage.tsx (UPDATED)
│   │       └── PaymentHistoryPage.tsx (UPDATED)
│   └── services/
│       ├── team.service.ts (+ uploadPhoto method)
│       ├── gallery.service.ts (+ uploadImage method)
│       ├── invoices.service.ts (NEW)
│       └── ... (other services with upload methods)
```

---

## 🔧 Technical Specifications

### File Upload Configuration

```typescript
// Backend: multer.config.ts
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { mkdirSync } from 'fs';

export const multerConfig = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      const module = req.route.path.split('/')[1]; // Extract module from route
      const companyId = req.user.companyId || 'default';
      const dir = `./uploads/${module}/${companyId}`;
      mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const uniqueName = `${uuidv4()}-${Date.now()}${extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 10, // Max 10 files per request (for gallery upload)
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg|pdf/;
    const isValid = allowedTypes.test(extname(file.originalname).toLowerCase());
    if (!isValid) {
      return cb(new Error('Invalid file type'), false);
    }
    cb(null, true);
  },
};
```

### Invoice Schema

```typescript
// Backend: src/invoices/schemas/invoice.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type InvoiceDocument = Invoice & Document;

@Schema({ timestamps: true, versionKey: false })
export class Invoice {
  @Prop({ required: true, unique: true })
  invoiceNumber: string; // Auto-generated: INV-202602-00001

  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Payment' })
  paymentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'SubscriptionPlan', required: true })
  subscriptionPlanId: Types.ObjectId;

  @Prop([{
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    amount: { type: Number, required: true },
  }])
  items: InvoiceItem[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  tax: number;

  @Prop({ required: true, default: 11 })
  taxRate: number; // PPN 11%

  @Prop({ required: true })
  total: number;

  @Prop({ default: 'IDR' })
  currency: string;

  @Prop({ required: true })
  issueDate: Date;

  @Prop({ required: true })
  dueDate: Date; // issueDate + 7 days

  @Prop()
  paidDate: Date;

  @Prop({ 
    enum: ['pending', 'paid', 'overdue', 'cancelled'], 
    default: 'pending' 
  })
  status: string;

  @Prop({ required: true })
  pdfPath: string; // /uploads/invoices/{companyId}/INV-xxx.pdf

  @Prop()
  notes: string;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);

// Auto-increment invoice number
InvoiceSchema.pre('save', async function(next) {
  if (this.isNew) {
    const now = new Date();
    const prefix = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const lastInvoice = await this.constructor.findOne({
      invoiceNumber: new RegExp(`^${prefix}`),
    }).sort({ invoiceNumber: -1 });
    
    const lastNumber = lastInvoice
      ? parseInt(lastInvoice.invoiceNumber.split('-')[2])
      : 0;
    
    this.invoiceNumber = `${prefix}-${String(lastNumber + 1).padStart(5, '0')}`;
  }
  next();
});
```

### Payment Schema Updates

```typescript
// Backend: src/payments/schemas/payment.schema.ts
@Schema({ timestamps: true, versionKey: false })
export class Payment {
  // ... existing fields

  @Prop({ type: Types.ObjectId, ref: 'Invoice' })
  invoiceId: Types.ObjectId; // Link to invoice

  @Prop()
  paymentProof: string; // File path (not base64)

  @Prop()
  receiptPath: string; // PDF receipt after approval

  @Prop({
    amountMatch: Boolean,
    isDuplicate: Boolean,
    warnings: [String],
  })
  verificationNotes: {
    amountMatch: boolean;
    isDuplicate: boolean;
    warnings: string[];
  };
}
```

### Frontend FileUpload Component

```tsx
// Frontend: src/components/common/FileUpload.tsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';

interface FileUploadProps {
  accept: string;
  maxSize: number;
  currentFile?: string;
  onUpload: (file: File) => Promise<void>;
  onRemove?: () => Promise<void>;
  label: string;
  required?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept,
  maxSize,
  currentFile,
  onUpload,
  onRemove,
  label,
  required = false,
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    // Validate size
    if (file.size > maxSize) {
      toast.error(`File size exceeds ${maxSize / 1024 / 1024}MB`);
      return;
    }

    try {
      setUploading(true);
      setProgress(0);
      
      await onUpload(file);
      
      setProgress(100);
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload file');
      console.error(error);
    } finally {
      setUploading(false);
    }
  }, [maxSize, onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.split(',').reduce((acc, type) => {
      acc[type.trim()] = [];
      return acc;
    }, {}),
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div className="file-upload">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {currentFile ? (
        <div className="relative">
          {/* Preview */}
          <div className="border rounded-lg p-4">
            {currentFile.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i) ? (
              <img 
                src={currentFile} 
                alt="Preview" 
                className="max-h-48 mx-auto"
              />
            ) : (
              <div className="text-center text-gray-500">
                📄 {currentFile.split('/').pop()}
              </div>
            )}
          </div>

          {/* Remove Button */}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded"
            >
              Remove
            </button>
          )}
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
            isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
          } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <div>
              <div className="mb-2">Uploading... {progress}%</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : isDragActive ? (
            <p>Drop the file here...</p>
          ) : (
            <div>
              <p className="text-gray-700 font-medium mb-1">
                Drop file here or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Max size: {maxSize / 1024 / 1024}MB
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
```

---

## 📦 Dependencies to Install

### Backend

```json
{
  "dependencies": {
    "@nestjs/platform-express": "^10.0.0",
    "multer": "^1.4.5-lts.1",
    "uuid": "^9.0.0",
    "pdfkit": "^0.13.0",
    "sharp": "^0.32.0"
  },
  "devDependencies": {
    "@types/multer": "^1.4.7",
    "@types/pdfkit": "^0.12.9"
  }
}
```

### Frontend

```json
{
  "dependencies": {
    "react-dropzone": "^14.2.3"
  }
}
```

---

## ✅ Success Criteria

| Criterion | Target | Verification |
|-----------|--------|--------------|
| **File Upload** | All 10 pages working | Manual test on each page |
| **File Storage** | Unique filenames, max 50MB | Upload 50MB file, check filename |
| **Invoice Generation** | Auto-generated on payment | Create payment, check invoice PDF |
| **Receipt Generation** | Auto-generated on approval | Approve payment, check receipt PDF |
| **File Cleanup** | Old files deleted on update/delete | Update record, check old file deleted |
| **Download Links** | Invoice & receipt downloadable | Click download buttons |
| **Proof Preview** | SuperAdmin sees inline preview | Open payment review modal |
| **Verification** | Warnings for mismatches | Upload proof with wrong amount |
| **No Base64** | All images as file paths | Check database records |
| **Security** | File validation working | Try to upload .exe file |
| **Performance** | 50MB upload completes | Upload 50MB image |
| **Documentation** | API & deployment docs complete | Read and follow docs |

---

## ⏱️ Estimated Effort

| Phase | Tasks | Estimated Time |
|-------|-------|----------------|
| **Phase 1** | Backend file upload infrastructure | 4-6 hours |
| **Phase 2** | Update 10 modules for file upload | 6-8 hours |
| **Phase 3** | Invoice system (schema, service, PDF) | 4-6 hours |
| **Phase 4** | Enhanced payment flow | 3-4 hours |
| **Phase 5** | Frontend FileUpload component + pages | 5-7 hours |
| **Phase 6** | Frontend payment UI updates | 2-3 hours |
| **Phase 7** | Testing, security, docs | 3-4 hours |
| **Total** | **27-38 hours** | **3-5 days full-time** |

---

## 🚨 Critical Notes

1. **Commercial Production System** - Quality over speed
2. **Transactional Operations** - Rollback on error (e.g., file upload fails → delete payment record)
3. **Security First** - File validation by magic numbers, not just extension
4. **Atomic Invoice Numbers** - Use database transactions to prevent duplicates
5. **Future-Proof** - Structure supports migration to S3/Cloudinary
6. **Backup Strategy** - Include `/uploads` in backup plan
7. **Testing with Real Data** - Test with actual 50MB files before deployment
8. **Monitoring** - Log file operations for audit trail
9. **Scalability** - Consider CDN for static files if traffic grows
10. **Documentation** - Keep deployment guide updated with every change

---

## 🎯 Next Steps

**User asked to:**
1. Check Settings menu API - ✅ Done (already working)
2. Implement file upload for all images - 📋 Plan ready
3. Setup backend storage with unique filenames - 📋 Plan ready
4. Complete payment system with invoices & receipts - 📋 Plan ready

**Ready to start implementation!** 🚀

Would you like to:
- **Start Phase 1** (Backend file upload infrastructure)?
- **Review/modify the plan** before starting?
- **Focus on specific modules first** (e.g., payment system only)?

Let me know and I'll begin implementation! 💪
