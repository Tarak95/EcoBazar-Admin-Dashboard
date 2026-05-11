/* =====================================================
   EcoBazar Dashboard — data.js

   ===================================================== */

const DB = {
  stats: {
    revenue:   1284650,
    orders:    3842,
    customers: 1276,
    products:  94,
  },

  // ---- Sales chart (last 7 days) ----
  salesWeek: {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    values: [42000, 58000, 37000, 71000, 65000, 89000, 54000],
  },
  salesMonth: {
    labels: ['W1','W2','W3','W4'],
    values: [210000, 340000, 280000, 454650],
  },
  salesYear: {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    values: [90000,120000,95000,140000,160000,180000,175000,210000,195000,230000,215000,250000],
  },

  // ---- Category chart ----
  categories: [
    { name: 'Vegetables', pct: 38, color: '#52B788' },
    { name: 'Fruits',     pct: 27, color: '#E76F51' },
    { name: 'Dairy',      pct: 18, color: '#1B4965' },
    { name: 'Grains',     pct: 17, color: '#9D4EDD' },
  ],

  // ---- Top products ----
  topProducts: [
    { name: 'Organic Spinach', emoji: '🥬', sales: 842, pct: 95 },
    { name: 'Fresh Strawberry',emoji: '🍓', sales: 720, pct: 82 },
    { name: 'Farm Eggs (12)',  emoji: '🥚', sales: 650, pct: 74 },
    { name: 'Brown Rice (1kg)',emoji: '🌾', sales: 580, pct: 66 },
    { name: 'Organic Mango',   emoji: '🥭', sales: 510, pct: 58 },
  ],

  // ---- Orders ----
  orders: [
    { id:'#ECO-1001', customer:'Rahim Uddin',    product:'Organic Spinach', amount:480,  date:'2025-05-10', status:'Delivered'  },
    { id:'#ECO-1002', customer:'Sumaiya Akter',  product:'Fresh Strawberry',amount:1200, date:'2025-05-10', status:'Processing' },
    { id:'#ECO-1003', customer:'Tanvir Hossain', product:'Farm Eggs (12)',  amount:360,  date:'2025-05-09', status:'Delivered'  },
    { id:'#ECO-1004', customer:'Riya Dey',       product:'Organic Mango',  amount:750,  date:'2025-05-09', status:'Pending'    },
    { id:'#ECO-1005', customer:'Nafis Islam',    product:'Brown Rice (1kg)',amount:290,  date:'2025-05-08', status:'Delivered'  },
    { id:'#ECO-1006', customer:'Priya Chowdhury',product:'Organic Spinach', amount:480,  date:'2025-05-08', status:'Cancelled'  },
    { id:'#ECO-1007', customer:'Sabbir Ahmed',   product:'Farm Eggs (12)',  amount:360,  date:'2025-05-07', status:'Processing' },
    { id:'#ECO-1008', customer:'Layla Begum',    product:'Fresh Strawberry',amount:1200, date:'2025-05-07', status:'Delivered'  },
  ],

  // ---- Products ----
  products: [
    { id:1, name:'Organic Spinach', cat:'Vegetables', emoji:'🥬', price:80,  stock:142, lowStock:false },
    { id:2, name:'Fresh Strawberry',cat:'Fruits',     emoji:'🍓', price:240, stock:8,   lowStock:true  },
    { id:3, name:'Farm Eggs (12)',  cat:'Dairy',      emoji:'🥚', price:180, stock:65,  lowStock:false },
    { id:4, name:'Brown Rice 1kg', cat:'Grains',     emoji:'🌾', price:120, stock:210, lowStock:false },
    { id:5, name:'Organic Mango',  cat:'Fruits',     emoji:'🥭', price:150, stock:90,  lowStock:false },
    { id:6, name:'Fresh Milk 1L',  cat:'Dairy',      emoji:'🥛', price:90,  stock:5,   lowStock:true  },
    { id:7, name:'Red Tomato',     cat:'Vegetables', emoji:'🍅', price:60,  stock:180, lowStock:false },
    { id:8, name:'Organic Carrot', cat:'Vegetables', emoji:'🥕', price:70,  stock:120, lowStock:false },
  ],

  // ---- Customers ----
  customers: [
    { name:'Rahim Uddin',     email:'rahim@mail.com',    phone:'01711-111111', orders:12, spent:5840  },
    { name:'Sumaiya Akter',   email:'sumaiya@mail.com',  phone:'01822-222222', orders:8,  spent:9600  },
    { name:'Tanvir Hossain',  email:'tanvir@mail.com',   phone:'01933-333333', orders:21, spent:7560  },
    { name:'Riya Dey',        email:'riya@mail.com',     phone:'01544-444444', orders:5,  spent:3750  },
    { name:'Nafis Islam',     email:'nafis@mail.com',    phone:'01755-555555', orders:15, spent:4350  },
    { name:'Priya Chowdhury', email:'priya@mail.com',    phone:'01666-666666', orders:3,  spent:1440  },
    { name:'Sabbir Ahmed',    email:'sabbir@mail.com',   phone:'01877-777777', orders:9,  spent:3240  },
    { name:'Layla Begum',     email:'layla@mail.com',    phone:'01988-888888', orders:18, spent:21600 },
  ],

  // ---- Monthly Revenue ----
  monthlyRevenue: [92000,118000,97000,143000,162000,184000,179000,214000,198000,234000,218000,254000],

  // ---- Order status breakdown ----
  orderStatus: { Delivered:2140, Processing:892, Pending:560, Cancelled:250 },

  // ---- Customer growth (monthly new customers) ----
  customerGrowth: [45,62,58,78,90,105,99,120,112,135,128,148],
};
