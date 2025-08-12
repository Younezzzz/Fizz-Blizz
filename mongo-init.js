// Скрипт инициализации MongoDB
db = db.getSiblingDB('fizz-blizz');

// Создаем пользователя для приложения
db.createUser({
  user: 'app_user',
  pwd: 'app_password',
  roles: [
    {
      role: 'readWrite',
      db: 'fizz-blizz'
    }
  ]
});

// Создаем коллекции
db.createCollection('users');
db.createCollection('products');
db.createCollection('orders');

// Создаем индексы
db.users.createIndex({ "email": 1 }, { unique: true });
db.products.createIndex({ "name": "text", "description": "text" });
db.products.createIndex({ "category": 1 });
db.products.createIndex({ "featured": 1 });
db.orders.createIndex({ "user": 1 });
db.orders.createIndex({ "createdAt": -1 });

print('MongoDB инициализирована успешно!');
