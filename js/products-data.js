// Product catalog — embedded directly so the site runs from file:// with no server.
// Swap this for a fetch('/api/products') call once the backend in /backend is connected to a real DB.
const PRODUCTS = [
  {
    "id": "mf-001",
    "sku": "MF-TSH-BLK-001",
    "name": "Premium Black Tee",
    "category": "T-Shirts",
    "price": 45.0,
    "compareAtPrice": null,
    "colors": [
      "Black",
      "Charcoal"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "stock": {
      "S": 12,
      "M": 20,
      "L": 18,
      "XL": 9,
      "XXL": 4
    },
    "material": "220gsm heavyweight combed cotton",
    "description": "A wardrobe fundamental cut from heavyweight cotton for a substantial, non-see-through drape. Reinforced collar, dropped shoulder seam, boxy silhouette.",
    "tags": [
      "new",
      "bestseller"
    ],
    "images": [
      "https://picsum.photos/seed/mf001a/900/1200",
      "https://picsum.photos/seed/mf001b/900/1200",
      "https://picsum.photos/seed/mf001c/900/1200"
    ]
  },
  {
    "id": "mf-002",
    "sku": "MF-TSH-WHT-002",
    "name": "Oversized White Tee",
    "category": "T-Shirts",
    "price": 42.0,
    "compareAtPrice": null,
    "colors": [
      "Off-White",
      "White"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": {
      "S": 6,
      "M": 14,
      "L": 11,
      "XL": 7
    },
    "material": "100% ring-spun organic cotton",
    "description": "Relaxed, oversized fit with dropped shoulders and extended hem. Garment-washed for a lived-in softness from the first wear.",
    "tags": [
      "new"
    ],
    "images": [
      "https://picsum.photos/seed/mf002a/900/1200",
      "https://picsum.photos/seed/mf002b/900/1200"
    ]
  },
  {
    "id": "mf-003",
    "sku": "MF-TSH-BGE-003",
    "name": "Essential Beige Tee",
    "category": "T-Shirts",
    "price": 40.0,
    "compareAtPrice": 48.0,
    "colors": [
      "Beige",
      "Sand"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": {
      "XS": 3,
      "S": 10,
      "M": 15,
      "L": 12,
      "XL": 5
    },
    "material": "200gsm combed cotton",
    "description": "Our take on the everyday tee \u2014 regular fit, tightly knit jersey that holds its shape wash after wash.",
    "tags": [
      "sale"
    ],
    "images": [
      "https://picsum.photos/seed/mf003a/900/1200",
      "https://picsum.photos/seed/mf003b/900/1200"
    ]
  },
  {
    "id": "mf-004",
    "sku": "MF-POL-NVY-004",
    "name": "Premium Polo",
    "category": "Polos",
    "price": 65.0,
    "compareAtPrice": null,
    "colors": [
      "Navy",
      "Black",
      "Olive"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "stock": {
      "S": 8,
      "M": 16,
      "L": 14,
      "XL": 10,
      "XXL": 2
    },
    "material": "Pique cotton, mother-of-pearl buttons",
    "description": "A tailored polo with a clean placket and ribbed collar built to hold shape. Sits between casual and smart-casual.",
    "tags": [
      "bestseller"
    ],
    "images": [
      "https://picsum.photos/seed/mf004a/900/1200",
      "https://picsum.photos/seed/mf004b/900/1200"
    ]
  },
  {
    "id": "mf-005",
    "sku": "MF-SHT-WHT-005",
    "name": "Oxford Shirt",
    "category": "Shirts",
    "price": 78.0,
    "compareAtPrice": null,
    "colors": [
      "White",
      "Light Blue"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": {
      "S": 5,
      "M": 12,
      "L": 9,
      "XL": 4
    },
    "material": "100% brushed Oxford cotton",
    "description": "Button-down collar, single chest pocket, classic straight hem. A textured weave that keeps its structure through the day.",
    "tags": [],
    "images": [
      "https://picsum.photos/seed/mf005a/900/1200",
      "https://picsum.photos/seed/mf005b/900/1200"
    ]
  },
  {
    "id": "mf-006",
    "sku": "MF-SHT-SND-006",
    "name": "Linen Shirt",
    "category": "Shirts",
    "price": 82.0,
    "compareAtPrice": null,
    "colors": [
      "Sand",
      "White",
      "Sage"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": {
      "S": 4,
      "M": 9,
      "L": 7,
      "XL": 3
    },
    "material": "100% European linen",
    "description": "Breathable, relaxed-fit linen shirt with a resort collar. Naturally textured with a soft hand-feel that improves with wear.",
    "tags": [
      "new"
    ],
    "images": [
      "https://picsum.photos/seed/mf006a/900/1200",
      "https://picsum.photos/seed/mf006b/900/1200"
    ]
  },
  {
    "id": "mf-007",
    "sku": "MF-PNT-KHK-007",
    "name": "Relaxed Fit Pants",
    "category": "Pants",
    "price": 88.0,
    "compareAtPrice": null,
    "colors": [
      "Khaki",
      "Black",
      "Olive"
    ],
    "sizes": [
      "30",
      "32",
      "34",
      "36",
      "38"
    ],
    "stock": {
      "30": 6,
      "32": 14,
      "34": 15,
      "36": 9,
      "38": 4
    },
    "material": "Cotton-twill blend with slight stretch",
    "description": "Tapered leg with a roomy thigh, drawstring waist and articulated knee. Engineered for movement without losing shape.",
    "tags": [
      "bestseller"
    ],
    "images": [
      "https://picsum.photos/seed/mf007a/900/1200",
      "https://picsum.photos/seed/mf007b/900/1200"
    ]
  },
  {
    "id": "mf-008",
    "sku": "MF-JNS-IND-008",
    "name": "Straight Jeans",
    "category": "Denim",
    "price": 95.0,
    "compareAtPrice": null,
    "colors": [
      "Indigo",
      "Black",
      "Washed Grey"
    ],
    "sizes": [
      "30",
      "32",
      "34",
      "36",
      "38"
    ],
    "stock": {
      "30": 5,
      "32": 12,
      "34": 13,
      "36": 8,
      "38": 3
    },
    "material": "13oz rigid selvedge denim",
    "description": "A true straight leg cut from rigid selvedge denim that breaks in to the body over time. Mid-rise, five-pocket construction.",
    "tags": [],
    "images": [
      "https://picsum.photos/seed/mf008a/900/1200",
      "https://picsum.photos/seed/mf008b/900/1200"
    ]
  },
  {
    "id": "mf-009",
    "sku": "MF-JKT-OLV-009",
    "name": "Bomber Jacket",
    "category": "Jackets",
    "price": 165.0,
    "compareAtPrice": 195.0,
    "colors": [
      "Olive",
      "Black"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": {
      "S": 3,
      "M": 7,
      "L": 6,
      "XL": 2
    },
    "material": "Nylon shell, ribbed knit trims, quilted lining",
    "description": "Classic bomber silhouette with a matte nylon shell and quilted lining for warmth without bulk. Ribbed collar, cuffs and hem.",
    "tags": [
      "sale"
    ],
    "images": [
      "https://picsum.photos/seed/mf009a/900/1200",
      "https://picsum.photos/seed/mf009b/900/1200"
    ]
  },
  {
    "id": "mf-010",
    "sku": "MF-JKT-IND-010",
    "name": "Denim Jacket",
    "category": "Jackets",
    "price": 145.0,
    "compareAtPrice": null,
    "colors": [
      "Indigo",
      "Black"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": {
      "S": 4,
      "M": 9,
      "L": 8,
      "XL": 3
    },
    "material": "12oz rigid denim",
    "description": "Boxy trucker-style jacket with a structured chest, adjustable side tabs and classic button placket.",
    "tags": [],
    "images": [
      "https://picsum.photos/seed/mf010a/900/1200",
      "https://picsum.photos/seed/mf010b/900/1200"
    ]
  },
  {
    "id": "mf-011",
    "sku": "MF-HOD-GRY-011",
    "name": "Heavyweight Hoodie",
    "category": "Knitwear",
    "price": 88.0,
    "compareAtPrice": null,
    "colors": [
      "Heather Grey",
      "Black",
      "Navy"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "stock": {
      "S": 7,
      "M": 15,
      "L": 16,
      "XL": 8,
      "XXL": 3
    },
    "material": "420gsm brushed-back fleece",
    "description": "A heavyweight hoodie with a dropped shoulder, kangaroo pocket and double-layered hood for structure that holds.",
    "tags": [
      "bestseller",
      "new"
    ],
    "images": [
      "https://picsum.photos/seed/mf011a/900/1200",
      "https://picsum.photos/seed/mf011b/900/1200"
    ]
  },
  {
    "id": "mf-012",
    "sku": "MF-ACC-BRN-012",
    "name": "Full-Grain Leather Belt",
    "category": "Accessories",
    "price": 55.0,
    "compareAtPrice": null,
    "colors": [
      "Brown",
      "Black"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "stock": {
      "S": 9,
      "M": 18,
      "L": 12
    },
    "material": "Full-grain vegetable-tanned leather, solid brass buckle",
    "description": "A lifetime belt cut from a single piece of full-grain leather with a solid brass buckle that ages into its own patina.",
    "tags": [],
    "images": [
      "https://picsum.photos/seed/mf012a/900/1200",
      "https://picsum.photos/seed/mf012b/900/1200"
    ]
  }
];
