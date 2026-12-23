// Auto-generated Cloud Firestore collection & relation schema metadata (Zero SQL / Zero Prisma)
export interface BelongsToMeta { targetModel: string; fkField: string; targetKey: string; }
export interface HasManyMeta { targetModel: string; fkField: string; targetKey: string; isList: boolean; }
export interface FirestoreModelMeta {
  modelName: string;
  collection: string;
  defaults: Record<string, any>;
  uniqueFields: string[];
  compoundUniques: string[][];
  belongsTo: Record<string, BelongsToMeta>;
  hasMany: Record<string, HasManyMeta>;
}

export const FIRESTORE_SCHEMA_META: Record<string, FirestoreModelMeta> = {
  "user": {
    "modelName": "User",
    "collection": "users",
    "defaults": {
      "role": "PATIENT",
      "additionalRoles": "[]",
      "status": "ACTIVE",
      "mfaEnabled": false
    },
    "uniqueFields": [
      "email",
      "phone"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "organization": {
        "targetModel": "organization",
        "fkField": "organizationId",
        "targetKey": "id"
      },
      "branch": {
        "targetModel": "hospitalBranch",
        "fkField": "branchId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "patientProfile": {
        "targetModel": "patientProfile",
        "fkField": "userId",
        "targetKey": "id",
        "isList": false
      },
      "doctorProfile": {
        "targetModel": "doctorProfile",
        "fkField": "userId",
        "targetKey": "id",
        "isList": false
      },
      "hospitalStaff": {
        "targetModel": "hospitalStaff",
        "fkField": "userId",
        "targetKey": "id",
        "isList": false
      },
      "pharmacistProfile": {
        "targetModel": "pharmacistProfile",
        "fkField": "userId",
        "targetKey": "id",
        "isList": false
      },
      "inventoryTransactions": {
        "targetModel": "inventoryTransaction",
        "fkField": "staffId",
        "targetKey": "id",
        "isList": true
      },
      "sales": {
        "targetModel": "sale",
        "fkField": "pharmacistId",
        "targetKey": "id",
        "isList": true
      },
      "supplier": {
        "targetModel": "supplier",
        "fkField": "userId",
        "targetKey": "id",
        "isList": false
      },
      "labStaff": {
        "targetModel": "laboratoryStaff",
        "fkField": "userId",
        "targetKey": "id",
        "isList": false
      },
      "consentGiven": {
        "targetModel": "consentRecord",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "consentReceived": {
        "targetModel": "consentRecord",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      },
      "notifications": {
        "targetModel": "notification",
        "fkField": "userId",
        "targetKey": "id",
        "isList": true
      },
      "auditLogs": {
        "targetModel": "auditLog",
        "fkField": "userId",
        "targetKey": "id",
        "isList": true
      },
      "sessions": {
        "targetModel": "userSession",
        "fkField": "userId",
        "targetKey": "id",
        "isList": true
      },
      "passwordResets": {
        "targetModel": "passwordResetToken",
        "fkField": "userId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "patientProfile": {
    "modelName": "PatientProfile",
    "collection": "patients",
    "defaults": {
      "preferredLanguage": "en"
    },
    "uniqueFields": [
      "userId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "orders": {
        "targetModel": "medicineOrder",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "testBookings": {
        "targetModel": "testBooking",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "diagnosticReports": {
        "targetModel": "diagnosticReport",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "appointments": {
        "targetModel": "appointment",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "admissions": {
        "targetModel": "admission",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "bedReservations": {
        "targetModel": "bedReservation",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "waitingList": {
        "targetModel": "waitingList",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "transfers": {
        "targetModel": "bedTransfer",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "discharges": {
        "targetModel": "discharge",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "inpatientInvoices": {
        "targetModel": "inpatientInvoice",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "invoices": {
        "targetModel": "invoice",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "payments": {
        "targetModel": "payment",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "insurancePolicies": {
        "targetModel": "insurancePolicy",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "insuranceClaims": {
        "targetModel": "insuranceClaim",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "consultations": {
        "targetModel": "consultation",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "prescriptionRecords": {
        "targetModel": "prescription",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "medicalRecords": {
        "targetModel": "medicalRecord",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      },
      "recordAccessLogs": {
        "targetModel": "recordAccessAudit",
        "fkField": "patientId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "hospital": {
    "modelName": "Hospital",
    "collection": "hospitals",
    "defaults": {
      "type": "Private",
      "operatingHours": "24x7",
      "verificationStatus": "VERIFIED",
      "rating": 4.8,
      "reviewCount": 120,
      "bedCapacity": 200,
      "availableBeds": 45,
      "icuBeds": 12,
      "emergencyAvailable": true,
      "ayushmanEmpanelled": true,
      "lat": 17.385,
      "lng": 78.4867
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "doctors": {
        "targetModel": "doctorProfile",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "staff": {
        "targetModel": "hospitalStaff",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "appointments": {
        "targetModel": "appointment",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "wards": {
        "targetModel": "ward",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "rooms": {
        "targetModel": "room",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "beds": {
        "targetModel": "bed",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "admissions": {
        "targetModel": "admission",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "bedReservations": {
        "targetModel": "bedReservation",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "waitingList": {
        "targetModel": "waitingList",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "cleaningTasks": {
        "targetModel": "cleaningTask",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "maintenanceRequests": {
        "targetModel": "maintenanceRequest",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "equipment": {
        "targetModel": "medicalEquipment",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "inpatientInvoices": {
        "targetModel": "inpatientInvoice",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "invoices": {
        "targetModel": "invoice",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "payments": {
        "targetModel": "payment",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "insuranceClaims": {
        "targetModel": "insuranceClaim",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "financialLedgers": {
        "targetModel": "financialLedger",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "branches": {
        "targetModel": "hospitalBranch",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "hospitalDepts": {
        "targetModel": "hospitalDepartment",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "servicePricings": {
        "targetModel": "hospitalServicePricing",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "operationTheatres": {
        "targetModel": "operationTheatre",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "surgeries": {
        "targetModel": "surgerySchedule",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "staffAttendances": {
        "targetModel": "staffAttendance",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "nurseTasks": {
        "targetModel": "nurseTask",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "consumables": {
        "targetModel": "consumableItem",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "complaints": {
        "targetModel": "hospitalComplaint",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "visitors": {
        "targetModel": "visitorLog",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      },
      "queueTokens": {
        "targetModel": "queueToken",
        "fkField": "hospitalId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "doctorProfile": {
    "modelName": "DoctorProfile",
    "collection": "doctors",
    "defaults": {
      "experienceYears": 5,
      "consultationFee": 500,
      "languages": "English, Hindi",
      "rating": 4.8,
      "reviewCount": 40,
      "availableDays": "Mon, Tue, Wed, Thu, Fri, Sat",
      "availableSlots": "09:00 AM, 10:00 AM, 11:30 AM, 02:00 PM, 04:00 PM",
      "slotDurationMins": 30,
      "consultationTypes": "In-Person, Video Consultation, Follow-up",
      "breakTimings": "01:00 PM - 02:00 PM",
      "leaveDates": "",
      "verified": true
    },
    "uniqueFields": [
      "userId",
      "registrationNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "category": {
        "targetModel": "medicalCategory",
        "fkField": "categoryId",
        "targetKey": "id"
      },
      "department": {
        "targetModel": "hospitalDepartment",
        "fkField": "departmentId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "appointments": {
        "targetModel": "appointment",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      },
      "admissions": {
        "targetModel": "admission",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      },
      "discharges": {
        "targetModel": "discharge",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      },
      "invoices": {
        "targetModel": "invoice",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      },
      "consultations": {
        "targetModel": "consultation",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      },
      "prescriptionRecords": {
        "targetModel": "prescription",
        "fkField": "doctorId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "hospitalStaff": {
    "modelName": "HospitalStaff",
    "collection": "staff",
    "defaults": {
      "shift": "Day"
    },
    "uniqueFields": [
      "userId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "pharmacy": {
    "modelName": "Pharmacy",
    "collection": "pharmacies",
    "defaults": {
      "operatingHours": "08:00 AM - 10:00 PM",
      "verificationStatus": "VERIFIED",
      "rating": 4.7,
      "deliveryAvailable": true,
      "serviceRadiusKm": 15
    },
    "uniqueFields": [
      "licenseNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "pharmacists": {
        "targetModel": "pharmacistProfile",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "inventories": {
        "targetModel": "inventory",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "batches": {
        "targetModel": "medicineBatch",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "transactions": {
        "targetModel": "inventoryTransaction",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "sales": {
        "targetModel": "sale",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "purchaseOrders": {
        "targetModel": "purchaseOrder",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "purchaseRequests": {
        "targetModel": "purchaseRequest",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      },
      "orders": {
        "targetModel": "medicineOrder",
        "fkField": "pharmacyId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "pharmacistProfile": {
    "modelName": "PharmacistProfile",
    "collection": "pharmacistProfiles",
    "defaults": {},
    "uniqueFields": [
      "userId",
      "regNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      },
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "medicine": {
    "modelName": "Medicine",
    "collection": "medicines",
    "defaults": {
      "requiresPrescription": false,
      "minThreshold": 20,
      "suggestedReorderQty": 100,
      "storageCondition": "Store below 25\u00b0C in a dry place"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "inventories": {
        "targetModel": "inventory",
        "fkField": "medicineId",
        "targetKey": "id",
        "isList": true
      },
      "batches": {
        "targetModel": "medicineBatch",
        "fkField": "medicineId",
        "targetKey": "id",
        "isList": true
      },
      "supplierProducts": {
        "targetModel": "supplierProduct",
        "fkField": "medicineId",
        "targetKey": "id",
        "isList": true
      },
      "purchaseOrders": {
        "targetModel": "purchaseOrder",
        "fkField": "medicineId",
        "targetKey": "id",
        "isList": true
      },
      "orderItems": {
        "targetModel": "medicineOrderItem",
        "fkField": "medicineId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "inventory": {
    "modelName": "Inventory",
    "collection": "pharmacyInventory",
    "defaults": {
      "totalQuantity": 0,
      "reservedQuantity": 0,
      "lowStockThreshold": 20,
      "unitPrice": 0,
      "status": "IN_STOCK"
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "pharmacyId",
        "medicineId"
      ]
    ],
    "belongsTo": {
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "medicine": {
        "targetModel": "medicine",
        "fkField": "medicineId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "batches": {
        "targetModel": "medicineBatch",
        "fkField": "inventoryId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "medicineBatch": {
    "modelName": "MedicineBatch",
    "collection": "medicineBatches",
    "defaults": {
      "isRecalled": false
    },
    "uniqueFields": [
      "qrCodeValue"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "medicine": {
        "targetModel": "medicine",
        "fkField": "medicineId",
        "targetKey": "id"
      },
      "inventory": {
        "targetModel": "inventory",
        "fkField": "inventoryId",
        "targetKey": "id"
      },
      "supplier": {
        "targetModel": "supplier",
        "fkField": "supplierId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "transactions": {
        "targetModel": "inventoryTransaction",
        "fkField": "batchId",
        "targetKey": "id",
        "isList": true
      },
      "sales": {
        "targetModel": "sale",
        "fkField": "batchId",
        "targetKey": "id",
        "isList": true
      },
      "orderItems": {
        "targetModel": "medicineOrderItem",
        "fkField": "batchId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "inventoryTransaction": {
    "modelName": "InventoryTransaction",
    "collection": "inventoryTransactions",
    "defaults": {
      "status": "COMPLETED"
    },
    "uniqueFields": [
      "transactionRef"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "batch": {
        "targetModel": "medicineBatch",
        "fkField": "batchId",
        "targetKey": "id"
      },
      "staff": {
        "targetModel": "user",
        "fkField": "staffId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "sale": {
    "modelName": "Sale",
    "collection": "pharmacySales",
    "defaults": {
      "paymentMode": "CASH"
    },
    "uniqueFields": [
      "saleRef"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "batch": {
        "targetModel": "medicineBatch",
        "fkField": "batchId",
        "targetKey": "id"
      },
      "pharmacist": {
        "targetModel": "user",
        "fkField": "pharmacistId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "supplier": {
    "modelName": "Supplier",
    "collection": "suppliers",
    "defaults": {
      "rating": 4.9,
      "leadTimeDays": 2,
      "status": "VERIFIED"
    },
    "uniqueFields": [
      "userId",
      "gstNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "batches": {
        "targetModel": "medicineBatch",
        "fkField": "supplierId",
        "targetKey": "id",
        "isList": true
      },
      "products": {
        "targetModel": "supplierProduct",
        "fkField": "supplierId",
        "targetKey": "id",
        "isList": true
      },
      "purchaseOrders": {
        "targetModel": "purchaseOrder",
        "fkField": "supplierId",
        "targetKey": "id",
        "isList": true
      },
      "purchaseRequests": {
        "targetModel": "purchaseRequest",
        "fkField": "supplierId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "supplierProduct": {
    "modelName": "SupplierProduct",
    "collection": "supplierProducts",
    "defaults": {
      "minOrderQuantity": 50,
      "inStock": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "supplierId",
        "medicineId"
      ]
    ],
    "belongsTo": {
      "supplier": {
        "targetModel": "supplier",
        "fkField": "supplierId",
        "targetKey": "id"
      },
      "medicine": {
        "targetModel": "medicine",
        "fkField": "medicineId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "purchaseOrder": {
    "modelName": "PurchaseOrder",
    "collection": "purchaseOrders",
    "defaults": {
      "status": "PENDING_APPROVAL"
    },
    "uniqueFields": [
      "poNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "supplier": {
        "targetModel": "supplier",
        "fkField": "supplierId",
        "targetKey": "id"
      },
      "medicine": {
        "targetModel": "medicine",
        "fkField": "medicineId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "purchaseRequest": {
    "modelName": "PurchaseRequest",
    "collection": "purchaseRequests",
    "defaults": {
      "status": "SUBMITTED"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "supplier": {
        "targetModel": "supplier",
        "fkField": "supplierId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "medicineOrder": {
    "modelName": "MedicineOrder",
    "collection": "pharmacyOrders",
    "defaults": {
      "status": "PENDING",
      "deliveryType": "DELIVERY",
      "paymentStatus": "PENDING"
    },
    "uniqueFields": [
      "orderNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "items": {
        "targetModel": "medicineOrderItem",
        "fkField": "orderId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "medicineOrderItem": {
    "modelName": "MedicineOrderItem",
    "collection": "pharmacyOrderItems",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "order": {
        "targetModel": "medicineOrder",
        "fkField": "orderId",
        "targetKey": "id"
      },
      "medicine": {
        "targetModel": "medicine",
        "fkField": "medicineId",
        "targetKey": "id"
      },
      "batch": {
        "targetModel": "medicineBatch",
        "fkField": "batchId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "diagnosticLaboratory": {
    "modelName": "DiagnosticLaboratory",
    "collection": "laboratories",
    "defaults": {
      "operatingHours": "07:00 AM - 08:00 PM",
      "verificationStatus": "VERIFIED",
      "rating": 4.9,
      "homeCollectionAvailable": true,
      "serviceRadiusKm": 15
    },
    "uniqueFields": [
      "licenseNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "staff": {
        "targetModel": "laboratoryStaff",
        "fkField": "laboratoryId",
        "targetKey": "id",
        "isList": true
      },
      "tests": {
        "targetModel": "diagnosticTest",
        "fkField": "laboratoryId",
        "targetKey": "id",
        "isList": true
      },
      "bookings": {
        "targetModel": "testBooking",
        "fkField": "laboratoryId",
        "targetKey": "id",
        "isList": true
      },
      "reports": {
        "targetModel": "diagnosticReport",
        "fkField": "laboratoryId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "laboratoryStaff": {
    "modelName": "LaboratoryStaff",
    "collection": "laboratoryStaff",
    "defaults": {},
    "uniqueFields": [
      "userId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      },
      "laboratory": {
        "targetModel": "diagnosticLaboratory",
        "fkField": "laboratoryId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "diagnosticTest": {
    "modelName": "DiagnosticTest",
    "collection": "diagnosticTests",
    "defaults": {
      "tatHours": 24,
      "fastingRequired": false
    },
    "uniqueFields": [
      "code"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "laboratory": {
        "targetModel": "diagnosticLaboratory",
        "fkField": "laboratoryId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "bookings": {
        "targetModel": "testBooking",
        "fkField": "testId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "testBooking": {
    "modelName": "TestBooking",
    "collection": "labBookings",
    "defaults": {
      "collectionType": "Lab Visit",
      "status": "BOOKED"
    },
    "uniqueFields": [
      "bookingRef"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "test": {
        "targetModel": "diagnosticTest",
        "fkField": "testId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "consultation": {
        "targetModel": "consultation",
        "fkField": "consultationId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "sample": {
        "targetModel": "sample",
        "fkField": "bookingId",
        "targetKey": "id",
        "isList": false
      },
      "report": {
        "targetModel": "diagnosticReport",
        "fkField": "bookingId",
        "targetKey": "id",
        "isList": false
      }
    }
  },
  "sample": {
    "modelName": "Sample",
    "collection": "labSamples",
    "defaults": {
      "storageTemp": "2-8\u00b0C",
      "status": "COLLECTED"
    },
    "uniqueFields": [
      "bookingId",
      "barcode"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "booking": {
        "targetModel": "testBooking",
        "fkField": "bookingId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "diagnosticReport": {
    "modelName": "DiagnosticReport",
    "collection": "labReports",
    "defaults": {
      "status": "AVAILABLE"
    },
    "uniqueFields": [
      "bookingId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "booking": {
        "targetModel": "testBooking",
        "fkField": "bookingId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "laboratory": {
        "targetModel": "diagnosticLaboratory",
        "fkField": "laboratoryId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "consultation": {
        "targetModel": "consultation",
        "fkField": "consultationId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "results": {
        "targetModel": "reportResultEntry",
        "fkField": "reportId",
        "targetKey": "id",
        "isList": true
      },
      "versions": {
        "targetModel": "reportVersion",
        "fkField": "reportId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "reportResultEntry": {
    "modelName": "ReportResultEntry",
    "collection": "labResults",
    "defaults": {
      "flag": "NORMAL"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "report": {
        "targetModel": "diagnosticReport",
        "fkField": "reportId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "reportVersion": {
    "modelName": "ReportVersion",
    "collection": "reportVersions",
    "defaults": {
      "versionNumber": 1
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "report": {
        "targetModel": "diagnosticReport",
        "fkField": "reportId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "appointment": {
    "modelName": "Appointment",
    "collection": "appointments",
    "defaults": {
      "status": "Scheduled",
      "type": "In-Person",
      "fee": 500,
      "paymentStatus": "Paid"
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "doctorId",
        "date",
        "timeSlot"
      ]
    ],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "category": {
        "targetModel": "medicalCategory",
        "fkField": "categoryId",
        "targetKey": "id"
      },
      "department": {
        "targetModel": "hospitalDepartment",
        "fkField": "departmentId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "consultation": {
        "targetModel": "consultation",
        "fkField": "appointmentId",
        "targetKey": "id",
        "isList": false
      }
    }
  },
  "consentRecord": {
    "modelName": "ConsentRecord",
    "collection": "consentRecords",
    "defaults": {
      "scope": "ALL_RECORDS",
      "status": "ACTIVE"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "user",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "user",
        "fkField": "doctorId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "notification": {
    "modelName": "Notification",
    "collection": "notifications",
    "defaults": {
      "category": "system",
      "read": false
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "auditLog": {
    "modelName": "AuditLog",
    "collection": "auditLogs",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "ward": {
    "modelName": "Ward",
    "collection": "wards",
    "defaults": {
      "floor": "1st Floor",
      "capacity": 20,
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "hospitalId",
        "code"
      ]
    ],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "rooms": {
        "targetModel": "room",
        "fkField": "wardId",
        "targetKey": "id",
        "isList": true
      },
      "beds": {
        "targetModel": "bed",
        "fkField": "wardId",
        "targetKey": "id",
        "isList": true
      },
      "equipment": {
        "targetModel": "medicalEquipment",
        "fkField": "wardId",
        "targetKey": "id",
        "isList": true
      },
      "nursingAssignments": {
        "targetModel": "nursingAssignment",
        "fkField": "wardId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "room": {
    "modelName": "Room",
    "collection": "rooms",
    "defaults": {
      "capacity": 1,
      "currentOccupancy": 0,
      "dailyRate": 1500,
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "wardId",
        "roomNumber"
      ]
    ],
    "belongsTo": {
      "ward": {
        "targetModel": "ward",
        "fkField": "wardId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "beds": {
        "targetModel": "bed",
        "fkField": "roomId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "bed": {
    "modelName": "Bed",
    "collection": "beds",
    "defaults": {
      "bedType": "SEMI_ELECTRIC",
      "dailyTariff": 1200,
      "status": "AVAILABLE"
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "hospitalId",
        "bedNumber"
      ]
    ],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "ward": {
        "targetModel": "ward",
        "fkField": "wardId",
        "targetKey": "id"
      },
      "room": {
        "targetModel": "room",
        "fkField": "roomId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "admissions": {
        "targetModel": "admission",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      },
      "bedAllocations": {
        "targetModel": "bedAllocation",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      },
      "bedReservations": {
        "targetModel": "bedReservation",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      },
      "fromTransfers": {
        "targetModel": "bedTransfer",
        "fkField": "toBedId",
        "targetKey": "id",
        "isList": true
      },
      "toTransfers": {
        "targetModel": "bedTransfer",
        "fkField": "toBedId",
        "targetKey": "id",
        "isList": true
      },
      "discharges": {
        "targetModel": "discharge",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      },
      "cleaningTasks": {
        "targetModel": "cleaningTask",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      },
      "maintenanceRequests": {
        "targetModel": "maintenanceRequest",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      },
      "equipment": {
        "targetModel": "medicalEquipment",
        "fkField": "bedId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "admission": {
    "modelName": "Admission",
    "collection": "admissions",
    "defaults": {
      "admissionType": "DIRECT",
      "requestedWardType": "GENERAL",
      "admissionStatus": "REQUESTED",
      "priority": "NORMAL"
    },
    "uniqueFields": [
      "admissionNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "bedAllocations": {
        "targetModel": "bedAllocation",
        "fkField": "admissionId",
        "targetKey": "id",
        "isList": true
      },
      "transfers": {
        "targetModel": "bedTransfer",
        "fkField": "admissionId",
        "targetKey": "id",
        "isList": true
      },
      "discharge": {
        "targetModel": "discharge",
        "fkField": "admissionId",
        "targetKey": "id",
        "isList": false
      },
      "inpatientInvoice": {
        "targetModel": "inpatientInvoice",
        "fkField": "admissionId",
        "targetKey": "id",
        "isList": false
      }
    }
  },
  "bedAllocation": {
    "modelName": "BedAllocation",
    "collection": "bedAllocations",
    "defaults": {
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "admission": {
        "targetModel": "admission",
        "fkField": "admissionId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "bedReservation": {
    "modelName": "BedReservation",
    "collection": "bedReservations",
    "defaults": {
      "status": "ACTIVE"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "waitingList": {
    "modelName": "WaitingList",
    "collection": "waitingList",
    "defaults": {
      "requestedWardType": "GENERAL",
      "bedCategory": "STANDARD",
      "priority": "NORMAL",
      "isolationRequired": false,
      "oxygenRequired": false,
      "ventilatorRequired": false,
      "status": "WAITING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "bedTransfer": {
    "modelName": "BedTransfer",
    "collection": "bedTransfers",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "admission": {
        "targetModel": "admission",
        "fkField": "admissionId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "fromBed": {
        "targetModel": "bed",
        "fkField": "fromBedId",
        "targetKey": "id"
      },
      "toBed": {
        "targetModel": "bed",
        "fkField": "toBedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "discharge": {
    "modelName": "Discharge",
    "collection": "dischargeSummaries",
    "defaults": {
      "dischargeType": "NORMAL",
      "billingCleared": false
    },
    "uniqueFields": [
      "admissionId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "admission": {
        "targetModel": "admission",
        "fkField": "admissionId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "cleaningTask": {
    "modelName": "CleaningTask",
    "collection": "housekeepingTasks",
    "defaults": {
      "status": "PENDING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "maintenanceRequest": {
    "modelName": "MaintenanceRequest",
    "collection": "maintenanceRequests",
    "defaults": {
      "priority": "MEDIUM",
      "status": "REPORTED"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "medicalEquipment": {
    "modelName": "MedicalEquipment",
    "collection": "equipment",
    "defaults": {
      "status": "AVAILABLE"
    },
    "uniqueFields": [
      "code"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "ward": {
        "targetModel": "ward",
        "fkField": "wardId",
        "targetKey": "id"
      },
      "bed": {
        "targetModel": "bed",
        "fkField": "bedId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "nursingAssignment": {
    "modelName": "NursingAssignment",
    "collection": "nursingAssignments",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "ward": {
        "targetModel": "ward",
        "fkField": "wardId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "inpatientInvoice": {
    "modelName": "InpatientInvoice",
    "collection": "inpatientInvoices",
    "defaults": {
      "bedCharges": 0,
      "roomCharges": 0,
      "icuCharges": 0,
      "nursingCharges": 0,
      "doctorCharges": 0,
      "labCharges": 0,
      "pharmacyCharges": 0,
      "procedureCharges": 0,
      "totalAmount": 0,
      "discountAmount": 0,
      "insuranceClaimAmount": 0,
      "paidAmount": 0,
      "outstandingBalance": 0,
      "status": "PENDING"
    },
    "uniqueFields": [
      "invoiceNumber",
      "admissionId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "admission": {
        "targetModel": "admission",
        "fkField": "admissionId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "invoice": {
    "modelName": "Invoice",
    "collection": "invoices",
    "defaults": {
      "category": "CONSULTATION",
      "subTotal": 0,
      "discountAmount": 0,
      "taxAmount": 0,
      "totalAmount": 0,
      "insuranceCovered": 0,
      "paidAmount": 0,
      "outstandingBalance": 0,
      "status": "PENDING"
    },
    "uniqueFields": [
      "invoiceNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "items": {
        "targetModel": "invoiceItem",
        "fkField": "invoiceId",
        "targetKey": "id",
        "isList": true
      },
      "payments": {
        "targetModel": "payment",
        "fkField": "invoiceId",
        "targetKey": "id",
        "isList": true
      },
      "refunds": {
        "targetModel": "refund",
        "fkField": "invoiceId",
        "targetKey": "id",
        "isList": true
      },
      "insuranceClaims": {
        "targetModel": "insuranceClaim",
        "fkField": "invoiceId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "invoiceItem": {
    "modelName": "InvoiceItem",
    "collection": "invoiceItems",
    "defaults": {
      "quantity": 1,
      "taxRate": 0
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "invoice": {
        "targetModel": "invoice",
        "fkField": "invoiceId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "payment": {
    "modelName": "Payment",
    "collection": "offlinePaymentRecords",
    "defaults": {
      "paymentGateway": "RAZORPAY",
      "status": "PENDING"
    },
    "uniqueFields": [
      "paymentReference",
      "idempotencyKey"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "invoice": {
        "targetModel": "invoice",
        "fkField": "invoiceId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "transactions": {
        "targetModel": "paymentTransaction",
        "fkField": "paymentId",
        "targetKey": "id",
        "isList": true
      },
      "refunds": {
        "targetModel": "refund",
        "fkField": "paymentId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "paymentTransaction": {
    "modelName": "PaymentTransaction",
    "collection": "paymentTransactions",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "payment": {
        "targetModel": "payment",
        "fkField": "paymentId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "refund": {
    "modelName": "Refund",
    "collection": "refundRecords",
    "defaults": {
      "status": "REQUESTED"
    },
    "uniqueFields": [
      "refundReference"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "payment": {
        "targetModel": "payment",
        "fkField": "paymentId",
        "targetKey": "id"
      },
      "invoice": {
        "targetModel": "invoice",
        "fkField": "invoiceId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "insurancePolicy": {
    "modelName": "InsurancePolicy",
    "collection": "insurancePolicies",
    "defaults": {
      "relationship": "SELF",
      "coPayPercentage": 0,
      "status": "ACTIVE"
    },
    "uniqueFields": [
      "policyNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "claims": {
        "targetModel": "insuranceClaim",
        "fkField": "policyId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "insuranceClaim": {
    "modelName": "InsuranceClaim",
    "collection": "insuranceClaims",
    "defaults": {
      "approvedAmount": 0,
      "rejectedAmount": 0,
      "patientPayable": 0,
      "status": "SUBMITTED"
    },
    "uniqueFields": [
      "claimNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "policy": {
        "targetModel": "insurancePolicy",
        "fkField": "policyId",
        "targetKey": "id"
      },
      "invoice": {
        "targetModel": "invoice",
        "fkField": "invoiceId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "financialLedger": {
    "modelName": "FinancialLedger",
    "collection": "financialLedger",
    "defaults": {},
    "uniqueFields": [
      "ledgerRef"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "paymentWebhookEvent": {
    "modelName": "PaymentWebhookEvent",
    "collection": "paymentWebhookEvents",
    "defaults": {
      "status": "PROCESSED"
    },
    "uniqueFields": [
      "eventId"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "paymentAuditLog": {
    "modelName": "PaymentAuditLog",
    "collection": "paymentAuditLogs",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "organization": {
    "modelName": "Organization",
    "collection": "organizations",
    "defaults": {
      "verificationStatus": "VERIFIED",
      "isActive": true
    },
    "uniqueFields": [
      "registrationCode"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "users": {
        "targetModel": "user",
        "fkField": "organizationId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "hospitalBranch": {
    "modelName": "HospitalBranch",
    "collection": "hospitalBranches",
    "defaults": {
      "operatingHours": "24x7",
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "hospitalId",
        "code"
      ]
    ],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "users": {
        "targetModel": "user",
        "fkField": "branchId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "roleDefinition": {
    "modelName": "RoleDefinition",
    "collection": "roleDefinitions",
    "defaults": {
      "isPrivileged": false
    },
    "uniqueFields": [
      "code"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "permissions": {
        "targetModel": "rolePermission",
        "fkField": "roleId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "permission": {
    "modelName": "Permission",
    "collection": "permissions",
    "defaults": {},
    "uniqueFields": [
      "code"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "roles": {
        "targetModel": "rolePermission",
        "fkField": "permissionId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "rolePermission": {
    "modelName": "RolePermission",
    "collection": "rolePermissions",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [
      [
        "roleId",
        "permissionId"
      ]
    ],
    "belongsTo": {
      "role": {
        "targetModel": "roleDefinition",
        "fkField": "roleId",
        "targetKey": "id"
      },
      "permission": {
        "targetModel": "permission",
        "fkField": "permissionId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "userSession": {
    "modelName": "UserSession",
    "collection": "userSessions",
    "defaults": {
      "isRevoked": false
    },
    "uniqueFields": [
      "tokenId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "passwordResetToken": {
    "modelName": "PasswordResetToken",
    "collection": "passwordResetTokens",
    "defaults": {
      "usedAt": null
    },
    "uniqueFields": [
      "tokenHash"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "hospitalDepartment": {
    "modelName": "HospitalDepartment",
    "collection": "departments",
    "defaults": {
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "hospitalId",
        "code"
      ]
    ],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "category": {
        "targetModel": "medicalCategory",
        "fkField": "categoryId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "doctors": {
        "targetModel": "doctorProfile",
        "fkField": "departmentId",
        "targetKey": "id",
        "isList": true
      },
      "appointments": {
        "targetModel": "appointment",
        "fkField": "departmentId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "hospitalServicePricing": {
    "modelName": "HospitalServicePricing",
    "collection": "hospitalServicePricings",
    "defaults": {
      "category": "OPD",
      "taxRate": 0,
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "operationTheatre": {
    "modelName": "OperationTheatre",
    "collection": "operationTheatres",
    "defaults": {
      "floor": "2nd Floor, Surgical Wing",
      "status": "AVAILABLE"
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "hospitalId",
        "code"
      ]
    ],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "surgeries": {
        "targetModel": "surgerySchedule",
        "fkField": "theatreId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "surgerySchedule": {
    "modelName": "SurgerySchedule",
    "collection": "surgeries",
    "defaults": {
      "priority": "ELECTIVE",
      "status": "SCHEDULED"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "theatre": {
        "targetModel": "operationTheatre",
        "fkField": "theatreId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "staffAttendance": {
    "modelName": "StaffAttendance",
    "collection": "attendance",
    "defaults": {
      "status": "ON_DUTY"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "nurseTask": {
    "modelName": "NurseTask",
    "collection": "nurseTasks",
    "defaults": {
      "category": "VITALS",
      "priority": "NORMAL",
      "status": "PENDING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "consumableItem": {
    "modelName": "ConsumableItem",
    "collection": "consumables",
    "defaults": {
      "quantity": 0,
      "unit": "Units",
      "minThreshold": 25,
      "status": "IN_STOCK"
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "hospitalId",
        "sku"
      ]
    ],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "hospitalComplaint": {
    "modelName": "HospitalComplaint",
    "collection": "hospitalComplaints",
    "defaults": {
      "priority": "MEDIUM",
      "status": "OPEN"
    },
    "uniqueFields": [
      "ticketNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "visitorLog": {
    "modelName": "VisitorLog",
    "collection": "visitorLogs",
    "defaults": {
      "status": "CHECKED_IN"
    },
    "uniqueFields": [
      "passCode"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "queueToken": {
    "modelName": "QueueToken",
    "collection": "queueTokens",
    "defaults": {
      "position": 1,
      "priority": "NORMAL",
      "status": "WAITING",
      "estimatedWaitMins": 10
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "consultation": {
    "modelName": "Consultation",
    "collection": "consultations",
    "defaults": {},
    "uniqueFields": [
      "appointmentId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "appointment": {
        "targetModel": "appointment",
        "fkField": "appointmentId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "prescription": {
        "targetModel": "prescription",
        "fkField": "consultationId",
        "targetKey": "id",
        "isList": false
      }
    }
  },
  "prescription": {
    "modelName": "Prescription",
    "collection": "prescriptions",
    "defaults": {
      "status": "ACTIVE"
    },
    "uniqueFields": [
      "prescriptionNumber",
      "consultationId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "consultation": {
        "targetModel": "consultation",
        "fkField": "consultationId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      },
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      },
      "appointment": {
        "targetModel": "appointment",
        "fkField": "appointmentId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "items": {
        "targetModel": "prescriptionItem",
        "fkField": "prescriptionId",
        "targetKey": "id",
        "isList": true
      },
      "dispensings": {
        "targetModel": "dispensingRecord",
        "fkField": "prescriptionId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "prescriptionItem": {
    "modelName": "PrescriptionItem",
    "collection": "prescriptionItems",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "prescription": {
        "targetModel": "prescription",
        "fkField": "prescriptionId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "medicalRecord": {
    "modelName": "MedicalRecord",
    "collection": "medicalRecords",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "recordAccessAudit": {
    "modelName": "RecordAccessAudit",
    "collection": "recordAccessAudits",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIHealthSession": {
    "modelName": "AIHealthSession",
    "collection": "aiHealthSessions",
    "defaults": {
      "language": "en",
      "consentHistoryUsed": false,
      "isEmergencyFlagged": false,
      "status": "ACTIVE"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "messages": {
        "targetModel": "aIMessage",
        "fkField": "sessionId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIMessage": {
    "modelName": "AIMessage",
    "collection": "aiChatMessages",
    "defaults": {
      "inputMode": "TEXT",
      "redFlagTriggered": false
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "session": {
        "targetModel": "aIHealthSession",
        "fkField": "sessionId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "medicalImage": {
    "modelName": "MedicalImage",
    "collection": "medicalImages",
    "defaults": {
      "qualityStatus": "VALIDATED",
      "status": "AWAITING_CLINICIAN_REVIEW"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "analyses": {
        "targetModel": "aIAnalysisResult",
        "fkField": "imageId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIAnalysisResult": {
    "modelName": "AIAnalysisResult",
    "collection": "aiAnalysisResults",
    "defaults": {
      "isValidatedClinicalModel": false
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "image": {
        "targetModel": "medicalImage",
        "fkField": "imageId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "reportAnalysis": {
    "modelName": "ReportAnalysis",
    "collection": "reportAnalyses",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "telemedicineSession": {
    "modelName": "TelemedicineSession",
    "collection": "telemedicineSessions",
    "defaults": {
      "providerMode": "SESSION_CHAT_AWAITING_VIDEO_CREDENTIALS",
      "status": "SCHEDULED",
      "chatTranscriptJson": "[]"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "ambulanceProvider": {
    "modelName": "AmbulanceProvider",
    "collection": "ambulanceProviders",
    "defaults": {
      "state": "Telangana",
      "verificationStatus": "VERIFIED",
      "isSyntheticDemo": true,
      "isOnline": true
    },
    "uniqueFields": [
      "registrationCode"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "drivers": {
        "targetModel": "ambulanceDriver",
        "fkField": "providerId",
        "targetKey": "id",
        "isList": true
      },
      "ambulances": {
        "targetModel": "ambulance",
        "fkField": "providerId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "ambulanceDriver": {
    "modelName": "AmbulanceDriver",
    "collection": "ambulanceDrivers",
    "defaults": {
      "emtCertified": true,
      "isOnDuty": true
    },
    "uniqueFields": [
      "licenseNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "provider": {
        "targetModel": "ambulanceProvider",
        "fkField": "providerId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "ambulances": {
        "targetModel": "ambulance",
        "fkField": "driverId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "ambulance": {
    "modelName": "Ambulance",
    "collection": "ambulances",
    "defaults": {
      "vehicleType": "ALS",
      "capabilitiesJson": "[]",
      "isOnline": true,
      "isSynthetic": true,
      "status": "AVAILABLE"
    },
    "uniqueFields": [
      "vehicleNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "provider": {
        "targetModel": "ambulanceProvider",
        "fkField": "providerId",
        "targetKey": "id"
      },
      "driver": {
        "targetModel": "ambulanceDriver",
        "fkField": "driverId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "locations": {
        "targetModel": "ambulanceLocation",
        "fkField": "ambulanceId",
        "targetKey": "id",
        "isList": true
      },
      "requests": {
        "targetModel": "emergencyRequest",
        "fkField": "ambulanceId",
        "targetKey": "id",
        "isList": true
      },
      "dispatchAttempts": {
        "targetModel": "dispatchAttempt",
        "fkField": "ambulanceId",
        "targetKey": "id",
        "isList": true
      },
      "assignments": {
        "targetModel": "ambulanceAssignment",
        "fkField": "ambulanceId",
        "targetKey": "id",
        "isList": true
      },
      "trips": {
        "targetModel": "ambulanceTrip",
        "fkField": "ambulanceId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "ambulanceLocation": {
    "modelName": "AmbulanceLocation",
    "collection": "ambulanceLocations",
    "defaults": {
      "source": "OPERATOR_GPS",
      "trackingActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "ambulance": {
        "targetModel": "ambulance",
        "fkField": "ambulanceId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "hospitalEmergencyUnit": {
    "modelName": "HospitalEmergencyUnit",
    "collection": "hospitalEmergencyUnits",
    "defaults": {
      "traumaLevel": "LEVEL_1",
      "capabilitiesJson": "[]",
      "erBedsAvailable": 8,
      "icuBedsAvailable": 4,
      "ventilatorsFree": 3,
      "isVerifiedReceiving": true,
      "isAcceptingDiversion": true
    },
    "uniqueFields": [
      "hospitalId"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "emergencyRequest": {
    "modelName": "EmergencyRequest",
    "collection": "emergencyRequests",
    "defaults": {
      "forSelf": true,
      "emergencyType": "GENERAL_EMERGENCY",
      "locationSource": "GPS",
      "severity": "CRITICAL",
      "hospitalAckStatus": "PENDING",
      "status": "PROVIDERS_ALERTED",
      "state": "PROVIDERS_ALERTED",
      "paymentBlocked": false
    },
    "uniqueFields": [
      "sosRef",
      "trackingToken",
      "idempotencyKey"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "ambulance": {
        "targetModel": "ambulance",
        "fkField": "ambulanceId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "dispatchAttempts": {
        "targetModel": "dispatchAttempt",
        "fkField": "requestId",
        "targetKey": "id",
        "isList": true
      },
      "assignment": {
        "targetModel": "ambulanceAssignment",
        "fkField": "requestId",
        "targetKey": "id",
        "isList": false
      },
      "trip": {
        "targetModel": "ambulanceTrip",
        "fkField": "requestId",
        "targetKey": "id",
        "isList": false
      },
      "notifications": {
        "targetModel": "emergencyNotification",
        "fkField": "requestId",
        "targetKey": "id",
        "isList": true
      },
      "auditLogs": {
        "targetModel": "emergencyAuditLog",
        "fkField": "requestId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "dispatchAttempt": {
    "modelName": "DispatchAttempt",
    "collection": "dispatchAttempts",
    "defaults": {
      "attemptRank": 1,
      "etaSource": "HAVERSINE_ESTIMATE",
      "status": "ALERTED"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "request": {
        "targetModel": "emergencyRequest",
        "fkField": "requestId",
        "targetKey": "id"
      },
      "ambulance": {
        "targetModel": "ambulance",
        "fkField": "ambulanceId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "ambulanceAssignment": {
    "modelName": "AmbulanceAssignment",
    "collection": "ambulanceAssignments",
    "defaults": {
      "assignedBy": "AUTO_OPERATOR_ACCEPT",
      "etaSource": "HAVERSINE_ESTIMATE"
    },
    "uniqueFields": [
      "requestId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "request": {
        "targetModel": "emergencyRequest",
        "fkField": "requestId",
        "targetKey": "id"
      },
      "ambulance": {
        "targetModel": "ambulance",
        "fkField": "ambulanceId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "ambulanceTrip": {
    "modelName": "AmbulanceTrip",
    "collection": "ambulanceTrips",
    "defaults": {
      "stage": "AMBULANCE_ASSIGNED",
      "locationSharingActive": true
    },
    "uniqueFields": [
      "requestId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "request": {
        "targetModel": "emergencyRequest",
        "fkField": "requestId",
        "targetKey": "id"
      },
      "ambulance": {
        "targetModel": "ambulance",
        "fkField": "ambulanceId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "emergencyContact": {
    "modelName": "EmergencyContact",
    "collection": "emergencyContacts",
    "defaults": {
      "relationship": "Family",
      "notifyOnSos": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "emergencyNotification": {
    "modelName": "EmergencyNotification",
    "collection": "emergencyNotifications",
    "defaults": {
      "channel": "IN_APP",
      "deliveryStatus": "QUEUED",
      "retryCount": 0
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "request": {
        "targetModel": "emergencyRequest",
        "fkField": "requestId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "emergencyAuditLog": {
    "modelName": "EmergencyAuditLog",
    "collection": "emergencyAuditLogs",
    "defaults": {
      "actorRole": "SYSTEM"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "request": {
        "targetModel": "emergencyRequest",
        "fkField": "requestId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "bloodBank": {
    "modelName": "BloodBank",
    "collection": "bloodBanks",
    "defaults": {},
    "uniqueFields": [
      "licenseNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "inventories": {
        "targetModel": "bloodInventory",
        "fkField": "bloodBankId",
        "targetKey": "id",
        "isList": true
      },
      "requests": {
        "targetModel": "bloodRequest",
        "fkField": "bloodBankId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "bloodInventory": {
    "modelName": "BloodInventory",
    "collection": "bloodInventory",
    "defaults": {
      "component": "PRBC",
      "unitsAvailable": 0
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "bloodBankId",
        "bloodGroup",
        "component"
      ]
    ],
    "belongsTo": {
      "bloodBank": {
        "targetModel": "bloodBank",
        "fkField": "bloodBankId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "bloodDonor": {
    "modelName": "BloodDonor",
    "collection": "bloodDonors",
    "defaults": {
      "eligible": true
    },
    "uniqueFields": [
      "anonymizedDonorCode"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "bloodDonation": {
    "modelName": "BloodDonation",
    "collection": "bloodDonations",
    "defaults": {
      "component": "WHOLE_BLOOD",
      "units": 1,
      "status": "SCHEDULED"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "bloodRequest": {
    "modelName": "BloodRequest",
    "collection": "bloodRequests",
    "defaults": {
      "component": "PRBC",
      "unitsRequested": 1,
      "urgency": "EMERGENCY",
      "status": "PENDING"
    },
    "uniqueFields": [
      "requestRef"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "bloodBank": {
        "targetModel": "bloodBank",
        "fkField": "bloodBankId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "insuranceProvider": {
    "modelName": "InsuranceProvider",
    "collection": "insuranceProviders",
    "defaults": {
      "isGovernmentScheme": false,
      "nhcxReady": false,
      "cashlessHospitalsCount": 120,
      "apiConfigured": false
    },
    "uniqueFields": [
      "code"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "homeServiceOffering": {
    "modelName": "HomeServiceOffering",
    "collection": "homeServiceOfferings",
    "defaults": {
      "available": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "homeServiceBooking": {
    "modelName": "HomeServiceBooking",
    "collection": "homeHealthcareBookings",
    "defaults": {
      "status": "BOOKED"
    },
    "uniqueFields": [
      "bookingRef"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "equipmentRental": {
    "modelName": "EquipmentRental",
    "collection": "equipmentRentals",
    "defaults": {
      "status": "REQUESTED"
    },
    "uniqueFields": [
      "rentalRef"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "vaccinationCenter": {
    "modelName": "VaccinationCenter",
    "collection": "vaccinationCenters",
    "defaults": {
      "isGovernment": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "vaccinationSchedule": {
    "modelName": "VaccinationSchedule",
    "collection": "vaccinationSchedules",
    "defaults": {
      "feeINR": 0,
      "slotsAvailable": 50
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "vaccinationRecord": {
    "modelName": "VaccinationRecord",
    "collection": "vaccinationRecords",
    "defaults": {
      "status": "SCHEDULED"
    },
    "uniqueFields": [
      "certificateRef"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "familyMember": {
    "modelName": "FamilyMember",
    "collection": "familyMembers",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "caregiverPermission": {
    "modelName": "CaregiverPermission",
    "collection": "caregiverPermissions",
    "defaults": {
      "accessScope": "VIEW_RECORDS",
      "status": "ACTIVE"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "aIConversation": {
    "modelName": "AIConversation",
    "collection": "aiConversations",
    "defaults": {
      "title": "Healthcare Assistant Session",
      "language": "en",
      "retentionDays": 90,
      "status": "ACTIVE"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "messages": {
        "targetModel": "aIConversationMessage",
        "fkField": "conversationId",
        "targetKey": "id",
        "isList": true
      },
      "workflowRuns": {
        "targetModel": "aIWorkflowRun",
        "fkField": "conversationId",
        "targetKey": "id",
        "isList": true
      },
      "approvals": {
        "targetModel": "aIApproval",
        "fkField": "conversationId",
        "targetKey": "id",
        "isList": true
      },
      "feedback": {
        "targetModel": "aIUserFeedback",
        "fkField": "conversationId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIConversationMessage": {
    "modelName": "AIConversationMessage",
    "collection": "aiMessages",
    "defaults": {
      "inputMode": "TEXT",
      "dataSource": "GENERAL_CLINICAL_GUIDANCE",
      "redFlagTriggered": false
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "conversation": {
        "targetModel": "aIConversation",
        "fkField": "conversationId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIAgent": {
    "modelName": "AIAgent",
    "collection": "aiAgents",
    "defaults": {
      "timeoutMs": 8000,
      "isEnabled": true
    },
    "uniqueFields": [
      "code"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "versions": {
        "targetModel": "aIAgentVersion",
        "fkField": "agentId",
        "targetKey": "id",
        "isList": true
      },
      "tasks": {
        "targetModel": "aIAgentTask",
        "fkField": "agentId",
        "targetKey": "id",
        "isList": true
      },
      "executions": {
        "targetModel": "aIAgentExecution",
        "fkField": "agentId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIAgentVersion": {
    "modelName": "AIAgentVersion",
    "collection": "aiAgentVersions",
    "defaults": {
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "agentId",
        "version"
      ]
    ],
    "belongsTo": {
      "agent": {
        "targetModel": "aIAgent",
        "fkField": "agentId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIWorkflowRun": {
    "modelName": "AIWorkflowRun",
    "collection": "aiWorkflowRuns",
    "defaults": {
      "executionMode": "SEQUENTIAL",
      "status": "RUNNING"
    },
    "uniqueFields": [
      "idempotencyKey"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "conversation": {
        "targetModel": "aIConversation",
        "fkField": "conversationId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "steps": {
        "targetModel": "aIWorkflowStep",
        "fkField": "workflowRunId",
        "targetKey": "id",
        "isList": true
      },
      "tasks": {
        "targetModel": "aIAgentTask",
        "fkField": "workflowRunId",
        "targetKey": "id",
        "isList": true
      },
      "approvals": {
        "targetModel": "aIApproval",
        "fkField": "workflowRunId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIWorkflowStep": {
    "modelName": "AIWorkflowStep",
    "collection": "aiWorkflowSteps",
    "defaults": {
      "status": "PENDING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "workflowRun": {
        "targetModel": "aIWorkflowRun",
        "fkField": "workflowRunId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIAgentTask": {
    "modelName": "AIAgentTask",
    "collection": "aiAgentTasks",
    "defaults": {
      "status": "PENDING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "workflowRun": {
        "targetModel": "aIWorkflowRun",
        "fkField": "workflowRunId",
        "targetKey": "id"
      },
      "agent": {
        "targetModel": "aIAgent",
        "fkField": "agentId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "executions": {
        "targetModel": "aIAgentExecution",
        "fkField": "taskId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIAgentExecution": {
    "modelName": "AIAgentExecution",
    "collection": "aiAgentExecutions",
    "defaults": {
      "durationMs": 0,
      "retryCount": 0
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "task": {
        "targetModel": "aIAgentTask",
        "fkField": "taskId",
        "targetKey": "id"
      },
      "agent": {
        "targetModel": "aIAgent",
        "fkField": "agentId",
        "targetKey": "id"
      }
    },
    "hasMany": {
      "toolCalls": {
        "targetModel": "aIAgentToolCall",
        "fkField": "executionId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "aIAgentToolCall": {
    "modelName": "AIAgentToolCall",
    "collection": "aiToolCalls",
    "defaults": {
      "consentChecked": false,
      "permissionGranted": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "execution": {
        "targetModel": "aIAgentExecution",
        "fkField": "executionId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIApproval": {
    "modelName": "AIApproval",
    "collection": "aiApprovals",
    "defaults": {
      "status": "PENDING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "workflowRun": {
        "targetModel": "aIWorkflowRun",
        "fkField": "workflowRunId",
        "targetKey": "id"
      },
      "conversation": {
        "targetModel": "aIConversation",
        "fkField": "conversationId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIKnowledgeSource": {
    "modelName": "AIKnowledgeSource",
    "collection": "aiKnowledgeSources",
    "defaults": {
      "isActive": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "aIUserFeedback": {
    "modelName": "AIUserFeedback",
    "collection": "aiFeedback",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "conversation": {
        "targetModel": "aIConversation",
        "fkField": "conversationId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "aIModelConfiguration": {
    "modelName": "AIModelConfiguration",
    "collection": "aiModelConfigurations",
    "defaults": {
      "isConfigured": false,
      "timeoutMs": 10000,
      "maxTokens": 1024
    },
    "uniqueFields": [
      "capability"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "aIUsageRecord": {
    "modelName": "AIUsageRecord",
    "collection": "aiUsageRecords",
    "defaults": {
      "promptTokens": 0,
      "completionTokens": 0,
      "latencyMs": 0
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "aIConsentRecord": {
    "modelName": "AIConsentRecord",
    "collection": "aiConsentRecords",
    "defaults": {
      "granted": false,
      "retentionDays": 90
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "userId",
        "scope"
      ]
    ],
    "belongsTo": {},
    "hasMany": {}
  },
  "hRStaffRecord": {
    "modelName": "HRStaffRecord",
    "collection": "hrStaffRecords",
    "defaults": {
      "shiftType": "DAY",
      "attendanceStatus": "PRESENT",
      "leaveBalanceDays": 14,
      "workloadScore": 50,
      "baseSalaryINR": 45000,
      "credentialsVerified": true,
      "trainingStatus": "COMPLETED"
    },
    "uniqueFields": [
      "employeeCode"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "shifts": {
        "targetModel": "staffShift",
        "fkField": "staffId",
        "targetKey": "id",
        "isList": true
      },
      "leaveRequests": {
        "targetModel": "staffLeaveRequest",
        "fkField": "staffId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "staffShift": {
    "modelName": "StaffShift",
    "collection": "shifts",
    "defaults": {
      "status": "SCHEDULED"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "staff": {
        "targetModel": "hRStaffRecord",
        "fkField": "staffId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "staffLeaveRequest": {
    "modelName": "StaffLeaveRequest",
    "collection": "staffLeaveRequests",
    "defaults": {
      "status": "PENDING"
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "staff": {
        "targetModel": "hRStaffRecord",
        "fkField": "staffId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "preventiveMaintenance": {
    "modelName": "PreventiveMaintenance",
    "collection": "preventiveMaintenance",
    "defaults": {
      "maintenanceType": "PREVENTIVE",
      "priority": "MEDIUM",
      "status": "SCHEDULED"
    },
    "uniqueFields": [
      "assetCode"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "biomedicalWasteLog": {
    "modelName": "BiomedicalWasteLog",
    "collection": "biomedicalWasteLogs",
    "defaults": {
      "disposalStatus": "COLLECTED"
    },
    "uniqueFields": [
      "manifestNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "supportTicket": {
    "modelName": "SupportTicket",
    "collection": "supportTickets",
    "defaults": {
      "requesterRole": "PATIENT",
      "priority": "MEDIUM",
      "status": "OPEN"
    },
    "uniqueFields": [
      "ticketNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "featureFlag": {
    "modelName": "FeatureFlag",
    "collection": "featureFlags",
    "defaults": {
      "enabled": false,
      "category": "SYSTEM"
    },
    "uniqueFields": [
      "key"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "aIModelEvaluation": {
    "modelName": "AIModelEvaluation",
    "collection": "aiModelEvaluations",
    "defaults": {
      "estimatedCostUsd": 0.0
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "sequenceCounter": {
    "modelName": "SequenceCounter",
    "collection": "sequenceCounters",
    "defaults": {
      "seq": 0
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "idempotencyRecord": {
    "modelName": "IdempotencyRecord",
    "collection": "idempotencyRecords",
    "defaults": {},
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "dispensingRecord": {
    "modelName": "DispensingRecord",
    "collection": "dispensingRecords",
    "defaults": {
      "status": "COMPLETED"
    },
    "uniqueFields": [
      "dispenseNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "prescription": {
        "targetModel": "prescription",
        "fkField": "prescriptionId",
        "targetKey": "id"
      },
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      },
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "medicalCategory": {
    "modelName": "MedicalCategory",
    "collection": "medicalCategories",
    "defaults": {
      "isActive": true,
      "displayOrder": 0
    },
    "uniqueFields": [
      "slug"
    ],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {
      "doctors": {
        "targetModel": "doctorProfile",
        "fkField": "categoryId",
        "targetKey": "id",
        "isList": true
      },
      "departments": {
        "targetModel": "hospitalDepartment",
        "fkField": "categoryId",
        "targetKey": "id",
        "isList": true
      },
      "appointments": {
        "targetModel": "appointment",
        "fkField": "categoryId",
        "targetKey": "id",
        "isList": true
      }
    }
  },
  "doctorSchedule": {
    "modelName": "DoctorSchedule",
    "collection": "doctorSchedules",
    "defaults": {
      "isLeave": false,
      "slotDurationMins": 30,
      "isSyntheticDemo": true
    },
    "uniqueFields": [],
    "compoundUniques": [
      [
        "doctorId",
        "date"
      ]
    ],
    "belongsTo": {
      "doctor": {
        "targetModel": "doctorProfile",
        "fkField": "doctorId",
        "targetKey": "id"
      },
      "hospital": {
        "targetModel": "hospital",
        "fkField": "hospitalId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "shipmentRecord": {
    "modelName": "ShipmentRecord",
    "collection": "shipments",
    "defaults": {
      "status": "DISPATCHED",
      "isSyntheticDemo": true
    },
    "uniqueFields": [
      "shipmentNumber"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "purchaseOrder": {
        "targetModel": "purchaseOrder",
        "fkField": "purchaseOrderId",
        "targetKey": "id"
      },
      "supplier": {
        "targetModel": "supplier",
        "fkField": "supplierId",
        "targetKey": "id"
      },
      "pharmacy": {
        "targetModel": "pharmacy",
        "fkField": "pharmacyId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "fhirExchangeRecord": {
    "modelName": "FhirExchangeRecord",
    "collection": "fhirExchangeRecords",
    "defaults": {
      "direction": "EXPORT",
      "status": "COMPLETED",
      "isSyntheticDemo": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {
      "patient": {
        "targetModel": "patientProfile",
        "fkField": "patientId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "userPreference": {
    "modelName": "UserPreference",
    "collection": "userPreferences",
    "defaults": {
      "preferredLanguage": "en",
      "onboardingCompleted": false,
      "ruralMode": false,
      "voiceEnabled": true,
      "isSyntheticDemo": true
    },
    "uniqueFields": [
      "userId"
    ],
    "compoundUniques": [],
    "belongsTo": {
      "user": {
        "targetModel": "user",
        "fkField": "userId",
        "targetKey": "id"
      }
    },
    "hasMany": {}
  },
  "dashboardSummary": {
    "modelName": "DashboardSummary",
    "collection": "dashboardSummaries",
    "defaults": {
      "isSyntheticDemo": true
    },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "governmentOrganization": {
    "modelName": "GovernmentOrganization",
    "collection": "governmentOrganizations",
    "defaults": { "level": "STATE", "isSyntheticDemo": true },
    "uniqueFields": ["code"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "administrativeJurisdiction": {
    "modelName": "AdministrativeJurisdiction",
    "collection": "administrativeJurisdictions",
    "defaults": { "level": "DISTRICT", "isSyntheticDemo": true },
    "uniqueFields": ["code"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "governmentUser": {
    "modelName": "GovernmentUser",
    "collection": "governmentUsers",
    "defaults": { "status": "ACTIVE", "isSyntheticDemo": true },
    "uniqueFields": ["userId"],
    "compoundUniques": [],
    "belongsTo": { "user": { "targetModel": "user", "fkField": "userId", "targetKey": "id" } },
    "hasMany": {}
  },
  "governmentRoleAssignment": {
    "modelName": "GovernmentRoleAssignment",
    "collection": "governmentRoleAssignments",
    "defaults": { "active": true, "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "stateRecord": {
    "modelName": "StateRecord",
    "collection": "states",
    "defaults": { "country": "IN", "isSyntheticDemo": true },
    "uniqueFields": ["code"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "districtRecord": {
    "modelName": "DistrictRecord",
    "collection": "districts",
    "defaults": { "isPilotDistrict": false, "isSyntheticDemo": true },
    "uniqueFields": ["code"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "mandalRecord": {
    "modelName": "MandalRecord",
    "collection": "mandals",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": ["code"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "villageRecord": {
    "modelName": "VillageRecord",
    "collection": "villages",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": ["code"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "healthcareFacility": {
    "modelName": "HealthcareFacility",
    "collection": "healthcareFacilities",
    "defaults": { "verificationStatus": "VERIFIED_SYNTHETIC_DEMO", "isActive": true, "isSyntheticDemo": true },
    "uniqueFields": ["facilityCode"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "primaryHealthCentre": {
    "modelName": "PrimaryHealthCentre",
    "collection": "primaryHealthCentres",
    "defaults": { "is24x7": true, "verificationStatus": "VERIFIED_SYNTHETIC_DEMO", "isSyntheticDemo": true },
    "uniqueFields": ["facilityId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "communityHealthCentre": {
    "modelName": "CommunityHealthCentre",
    "collection": "communityHealthCentres",
    "defaults": { "hasEmergencyStabilization": true, "verificationStatus": "VERIFIED_SYNTHETIC_DEMO", "isSyntheticDemo": true },
    "uniqueFields": ["facilityId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "facilityCapability": {
    "modelName": "FacilityCapability",
    "collection": "facilityCapabilities",
    "defaults": { "available": true, "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "facilityAvailability": {
    "modelName": "FacilityAvailability",
    "collection": "facilityAvailability",
    "defaults": { "operationalStatus": "OPERATIONAL", "isSyntheticDemo": true },
    "uniqueFields": ["facilityId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "facilityVerification": {
    "modelName": "FacilityVerification",
    "collection": "facilityVerification",
    "defaults": { "status": "VERIFIED_SYNTHETIC_DEMO", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "communityHealthWorker": {
    "modelName": "CommunityHealthWorker",
    "collection": "communityHealthWorkers",
    "defaults": { "workerType": "ASHA", "status": "ACTIVE", "isSyntheticDemo": true },
    "uniqueFields": ["userId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "ruralHealthcareRequest": {
    "modelName": "RuralHealthcareRequest",
    "collection": "ruralHealthcareRequests",
    "defaults": { "status": "REQUEST_CREATED", "escalationLevel": 0, "isSyntheticDemo": true },
    "uniqueFields": ["requestNumber"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "phcAlert": {
    "modelName": "PhcAlert",
    "collection": "phcAlerts",
    "defaults": { "status": "ALERT_SENT", "deliveryChannel": "IN_APP", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "phcAcknowledgement": {
    "modelName": "PhcAcknowledgement",
    "collection": "phcAcknowledgements",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "healthcareReferral": {
    "modelName": "HealthcareReferral",
    "collection": "healthcareReferrals",
    "defaults": { "status": "REFERRED", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "communityHealthVisit": {
    "modelName": "CommunityHealthVisit",
    "collection": "communityHealthVisits",
    "defaults": { "visitStatus": "SCHEDULED", "syncStatus": "SYNCED", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "ruralRequestEscalation": {
    "modelName": "RuralRequestEscalation",
    "collection": "ruralRequestEscalations",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "operationalEvent": {
    "modelName": "OperationalEvent",
    "collection": "operationalEvents",
    "defaults": { "processed": true, "isSyntheticDemo": true },
    "uniqueFields": ["idempotencyKey"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "eventOutbox": {
    "modelName": "EventOutbox",
    "collection": "eventOutbox",
    "defaults": { "status": "PENDING", "retryCount": 0, "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "healthcareAlert": {
    "modelName": "HealthcareAlert",
    "collection": "healthcareAlerts",
    "defaults": { "severity": "MEDIUM", "status": "OPEN", "deliveryStatus": "DELIVERED_IN_APP", "isSyntheticDemo": true },
    "uniqueFields": ["alertNumber"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "alertAssignment": {
    "modelName": "AlertAssignment",
    "collection": "alertAssignments",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "alertDelivery": {
    "modelName": "AlertDelivery",
    "collection": "alertDeliveries",
    "defaults": { "status": "DELIVERED_IN_APP", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "alertAcknowledgement": {
    "modelName": "AlertAcknowledgement",
    "collection": "alertAcknowledgements",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "alertEscalation": {
    "modelName": "AlertEscalation",
    "collection": "alertEscalations",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "moduleHealthStatus": {
    "modelName": "ModuleHealthStatus",
    "collection": "moduleHealthStatus",
    "defaults": { "status": "OPERATIONAL", "freshness": "LIVE", "isSyntheticDemo": true },
    "uniqueFields": ["moduleId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "feedbackTemplate": {
    "modelName": "FeedbackTemplate",
    "collection": "feedbackTemplates",
    "defaults": { "active": true, "isSyntheticDemo": true },
    "uniqueFields": ["moduleId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "serviceFeedback": {
    "modelName": "ServiceFeedback",
    "collection": "serviceFeedback",
    "defaults": { "rating": 5, "language": "en", "isAnonymous": false, "isSyntheticDemo": true },
    "uniqueFields": ["feedbackNumber"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "feedbackAnalysis": {
    "modelName": "FeedbackAnalysis",
    "collection": "feedbackAnalysis",
    "defaults": { "sentiment": "POSITIVE", "humanReviewed": false, "isSyntheticDemo": true },
    "uniqueFields": ["feedbackId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "grievance": {
    "modelName": "Grievance",
    "collection": "grievances",
    "defaults": { "status": "SUBMITTED", "currentTier": "DEPARTMENT", "isSyntheticDemo": true },
    "uniqueFields": ["grievanceNumber"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "grievanceAssignment": {
    "modelName": "GrievanceAssignment",
    "collection": "grievanceAssignments",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "grievanceEscalation": {
    "modelName": "GrievanceEscalation",
    "collection": "grievanceEscalations",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "correctiveAction": {
    "modelName": "CorrectiveAction",
    "collection": "correctiveActions",
    "defaults": { "status": "IN_PROGRESS", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "resolutionFeedback": {
    "modelName": "ResolutionFeedback",
    "collection": "resolutionFeedback",
    "defaults": { "satisfied": true, "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "facilityMetric": {
    "modelName": "FacilityMetric",
    "collection": "facilityMetrics",
    "defaults": { "freshness": "LIVE", "isSyntheticDemo": true },
    "uniqueFields": ["facilityId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "districtMetric": {
    "modelName": "DistrictMetric",
    "collection": "districtMetrics",
    "defaults": { "freshness": "LIVE", "isSyntheticDemo": true },
    "uniqueFields": ["districtId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "stateMetric": {
    "modelName": "StateMetric",
    "collection": "stateMetrics",
    "defaults": { "freshness": "LIVE", "isSyntheticDemo": true },
    "uniqueFields": ["stateId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "nationalMetric": {
    "modelName": "NationalMetric",
    "collection": "nationalMetrics",
    "defaults": { "freshness": "LIVE", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "resourceAvailability": {
    "modelName": "ResourceAvailability",
    "collection": "resourceAvailability",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "publicHealthSignal": {
    "modelName": "PublicHealthSignal",
    "collection": "publicHealthSignals",
    "defaults": { "reviewStatus": "SIGNAL_PENDING_PUBLIC_HEALTH_REVIEW", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "forecastingResult": {
    "modelName": "ForecastingResult",
    "collection": "forecastingResults",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "reportingSnapshot": {
    "modelName": "ReportingSnapshot",
    "collection": "reportingSnapshots",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "governmentAuditLog": {
    "modelName": "GovernmentAuditLog",
    "collection": "governmentAuditLogs",
    "defaults": { "outcome": "SUCCESS", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "notificationPreference": {
    "modelName": "NotificationPreference",
    "collection": "notificationPreferences",
    "defaults": { "inAppEnabled": true, "smsEnabled": false, "pushEnabled": false, "isSyntheticDemo": true },
    "uniqueFields": ["userId"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "databaseUsageMetric": {
    "modelName": "DatabaseUsageMetric",
    "collection": "databaseUsageMetrics",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "systemHealthMetric": {
    "modelName": "SystemHealthMetric",
    "collection": "systemHealthMetrics",
    "defaults": { "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "integrationStatus": {
    "modelName": "IntegrationStatus",
    "collection": "integrationStatus",
    "defaults": { "status": "NOT_CONFIGURED", "isSyntheticDemo": true },
    "uniqueFields": ["integrationKey"],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  },
  "dataQualityIssue": {
    "modelName": "DataQualityIssue",
    "collection": "dataQualityIssues",
    "defaults": { "status": "OPEN", "isSyntheticDemo": true },
    "uniqueFields": [],
    "compoundUniques": [],
    "belongsTo": {},
    "hasMany": {}
  }
};
