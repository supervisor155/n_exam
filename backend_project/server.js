import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-here';

// Database configuration for MySQL Workbench
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'khanifa',
  database: 'stock_inventory',
  port: 3306
};

// Database connection
let db;

// Initialize database connection
const initDatabase = () => {
  return mysql.createConnection(dbConfig)
    .then(connection => {
      db = connection;
      console.log('Database connection established successfully!');
      return connection;
    })
    .catch(error => {
      console.error('Database connection failed:', error.message);
      console.log('Please ensure MySQL Workbench is running and credentials are correct.');
      throw error;
    });
};

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ message: 'Invalid token.' });
  }
};

// Middleware to check admin role
const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin rights required.' });
  }
  next();
};

// Express middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// AUTH ROUTES
// Register user
app.post('/api/auth/register', (req, res) => {
  const { username, email, password, role = 'user' } = req.body;
  
  return db.execute('SELECT * FROM users WHERE username = ? OR email = ?', [username, email])
    .then(([existingUsers]) => {
      if (existingUsers.length > 0) {
        return res.status(400).json({ message: 'User already exists' });
      }
    
      return bcrypt.hash(password, 10)
        .then(hashedPassword => {
          return db.execute(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, hashedPassword, role]
          );
        })
        .then(([result]) => {
          res.status(201).json({ 
            message: 'User created successfully',
            userId: result.insertId 
          });
        });
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Login user
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  return db.execute('SELECT * FROM users WHERE username = ?', [username])
    .then(([users]) => {
      const user = users[0];
      
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      
      return bcrypt.compare(password, user.password)
        .then(isValidPassword => {
          if (!isValidPassword) {
            return res.status(400).json({ message: 'Invalid credentials' });
          }
          // json webtocken function
          const token = jwt.sign(
            { userId: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
          );
          
          res.json({
            token,
            user: {
              id: user.id,
              username: user.username,
              email: user.email,
              role: user.role
            }
          });
        });
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get all users (admin only)
app.get('/api/auth/users', verifyToken, verifyAdmin, (req, res) => {
  return db.execute('SELECT id, username, email, role, created_at FROM users')
    .then(([users]) => {
      res.json(users);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// SPARE PARTS ROUTES
// Get all spare parts
app.get('/api/spare-parts', verifyToken, (req, res) => {
  return db.execute('SELECT * FROM spare_parts ORDER BY created_at DESC')
    .then(([spareParts]) => {
      res.json(spareParts);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get spare part by ID
app.get('/api/spare-parts/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  
  return db.execute('SELECT * FROM spare_parts WHERE id = ?', [id])
    .then(([spareParts]) => {
      const sparePart = spareParts[0];
      
      if (!sparePart) {
        return res.status(404).json({ message: 'Spare part not found' });
      }
      
      res.json(sparePart);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Create spare part
app.post('/api/spare-parts', verifyToken, verifyAdmin, (req, res) => {
  const { name, category, unit_price } = req.body;
  
  return db.execute(
    'INSERT INTO spare_parts (name, category, unit_price) VALUES (?, ?, ?)',
    [name, category, unit_price]
  )
    .then(([result]) => {
      return db.execute('SELECT * FROM spare_parts WHERE id = ?', [result.insertId]);
    })
    .then(([newSpareParts]) => {
      res.status(201).json(newSpareParts[0]);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Update spare part
app.put('/api/spare-parts/:id', verifyToken, verifyAdmin, (req, res) => {
  const { id } = req.params;
  const { name, category, unit_price } = req.body;
  
  return db.execute(
    'UPDATE spare_parts SET name = ?, category = ?, unit_price = ? WHERE id = ?',
    [name, category, unit_price, id]
  )
    .then(([result]) => {
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Spare part not found' });
      }
      
      return db.execute('SELECT * FROM spare_parts WHERE id = ?', [id]);
    })
    .then(([updatedSpareParts]) => {
      res.json(updatedSpareParts[0]);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Delete spare part
app.delete('/api/spare-parts/:id', verifyToken, verifyAdmin, (req, res) => {
  const { id } = req.params;
  
  return db.execute('DELETE FROM spare_parts WHERE id = ?', [id])
    .then(([result]) => {
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Spare part not found' });
      }
      
      res.json({ message: 'Spare part deleted successfully' });
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// STOCK IN ROUTES  and Get all stock in records
// 
app.get('/api/stock-in', verifyToken, (req, res) => {
  return db.execute('SELECT * FROM stock_in ORDER BY stock_in_date DESC')
    .then(([stockInRecords]) => {
      res.json(stockInRecords);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Create stock in record
app.post('/api/stock-in', verifyToken, (req, res) => {
  const { spare_part_id, stock_in_quantity } = req.body;
  
  return db.execute(
    'INSERT INTO stock_in (spare_part_id, stock_in_quantity) VALUES (?, ?)',
    [spare_part_id, stock_in_quantity]
  )
    .then(([result]) => {
      return db.execute('SELECT * FROM stock_in WHERE id = ?', [result.insertId]);
    })
    .then(([newStockInRecords]) => {
      res.status(201).json(newStockInRecords[0]);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get stock in by ID
app.get('/api/stock-in/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  
  return db.execute('SELECT * FROM stock_in WHERE id = ?', [id])
    .then(([stockInRecords]) => {
      const stockInRecord = stockInRecords[0];
      
      if (!stockInRecord) {
        return res.status(404).json({ message: 'Stock in record not found' });
      }
      
      res.json(stockInRecord);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// STOCK OUT ROUTES
// Get all stock out records
app.get('/api/stock-out', verifyToken, (req, res) => {
  return db.execute('SELECT * FROM stock_out ORDER BY stock_out_date DESC')
    .then(([stockOutRecords]) => {
      res.json(stockOutRecords);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Create stock out record
app.post('/api/stock-out', verifyToken, (req, res) => {
  const { spare_part_id, stock_in_id, stock_out_quantity, stock_out_unit_price } = req.body;
  const user_id = req.user.userId;
  
  return db.execute(
    'INSERT INTO stock_out (spare_part_id, stock_in_id, stock_out_quantity, stock_out_unit_price, user_id) VALUES (?, ?, ?, ?, ?)',
    [spare_part_id, stock_in_id, stock_out_quantity, stock_out_unit_price, user_id]
  )
    .then(([result]) => {
      return db.execute('SELECT * FROM stock_out WHERE id = ?', [result.insertId]);
    })
    .then(([newStockOutRecords]) => {
      res.status(201).json(newStockOutRecords[0]);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get stock out by ID
app.get('/api/stock-out/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  
  return db.execute('SELECT * FROM stock_out WHERE id = ?', [id])
    .then(([stockOutRecords]) => {
      if (stockOutRecords.length === 0) {
        return res.status(404).json({ message: 'Stock out record not found' });
      }
      
      res.json(stockOutRecords[0]);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// REPORTS ROUTES
// Get inventory summary report
app.get('/api/reports/inventory-summary', verifyToken, (req, res) => {
  return db.execute('SELECT * FROM spare_parts ORDER BY name')
    .then(([summary]) => {
      res.json(summary);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get stock movement report
app.get('/api/reports/stock-movement', verifyToken, (req, res) => {
  return db.execute('SELECT * FROM stock_in ORDER BY stock_in_date DESC')
    .then(([movements]) => {
      res.json(movements);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get low stock alert
app.get('/api/reports/low-stock', verifyToken, (req, res) => {
  const { threshold = 10 } = req.query;
  
  return db.execute('SELECT * FROM spare_parts ORDER BY name')
    .then(([lowStock]) => {
      res.json(lowStock);
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Get dashboard stats
app.get('/api/reports/dashboard', verifyToken, (req, res) => {
  return db.execute('SELECT COUNT(*) as count FROM spare_parts')
    .then(([totalParts]) => {
      res.json({
        totalSpareParts: totalParts[0].count,
        totalStockInTransactions: 0,
        totalStockOutTransactions: 0,
        totalInventoryValue: 0,
        lowStockItems: 0
      });
    })
    .catch(error => {
      res.status(500).json({ message: 'Server error', error: error.message });
    });
});

// Start server
const startServer = () => {
  return initDatabase()
    .then(() => {
      console.log('Database connected successfully');
    })
    .catch(error => {
      console.error('Database initialization failed:', error);
      console.log('Continuing without database - server will run for frontend testing only');
    })
    .finally(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log('Open your browser and navigate to http://localhost:3001');

     
      });
    });
};

startServer();