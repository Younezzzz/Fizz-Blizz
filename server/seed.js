const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './config.env' });

const User = require('./models/User');
const Product = require('./models/Product');

// Мок-данные для товаров
const productsData = [
  // Бомбочки для ванны
  {
    name: 'Лавандовая мечта',
    description: 'Успокаивающая бомбочка для ванны с ароматом лаванды. Помогает расслабиться и снять стресс после долгого дня.',
    price: 250,
    category: 'bombs',
    images: ['/images/bomb-lavender.jpg'],
    colors: ['Фиолетовый', 'Лавандовый'],
    scents: ['Лаванда'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Масло лаванды', 'Сульфат магния'],
    weight: 150,
    inStock: true,
    stockQuantity: 50,
    featured: true,
    rating: { average: 4.8, count: 127 },
    tags: ['расслабление', 'антистресс', 'лаванда']
  },
  {
    name: 'Цитрусовая энергия',
    description: 'Бодрящая бомбочка с цитрусовым ароматом. Идеально для утренних ванн и поднятия настроения.',
    price: 220,
    category: 'bombs',
    images: ['/images/bomb-citrus.jpg'],
    colors: ['Жёлтый', 'Оранжевый'],
    scents: ['Цитрус'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Эфирное масло апельсина', 'Куркума'],
    weight: 120,
    inStock: true,
    stockQuantity: 45,
    featured: true,
    rating: { average: 4.6, count: 89 },
    tags: ['бодрость', 'энергия', 'цитрус']
  },
  {
    name: 'Розовое облако',
    description: 'Нежная бомбочка с ароматом розы. Создает романтическую атмосферу и ухаживает за кожей.',
    price: 280,
    category: 'bombs',
    images: ['/images/bomb-rose.jpg'],
    colors: ['Розовый', 'Малиновый'],
    scents: ['Роза'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Масло розы', 'Лепестки роз'],
    weight: 140,
    inStock: true,
    stockQuantity: 30,
    featured: true,
    rating: { average: 4.9, count: 156 },
    tags: ['романтика', 'уход за кожей', 'роза']
  },
  {
    name: 'Мятная свежесть',
    description: 'Освежающая бомбочка с мятным ароматом. Отлично подходит для вечерних ванн и снятия усталости.',
    price: 200,
    category: 'bombs',
    images: ['/images/bomb-mint.jpg'],
    colors: ['Мятный', 'Зелёный'],
    scents: ['Мята'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Масло мяты', 'Хлорофилл'],
    weight: 130,
    inStock: true,
    stockQuantity: 60,
    featured: false,
    rating: { average: 4.5, count: 73 },
    tags: ['свежесть', 'освежение', 'мята']
  },
  {
    name: 'Ванильная нежность',
    description: 'Сладкая бомбочка с ванильным ароматом. Создает уютную атмосферу и увлажняет кожу.',
    price: 240,
    category: 'bombs',
    images: ['/images/bomb-vanilla.jpg'],
    colors: ['Кремовый', 'Белый'],
    scents: ['Ваниль'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Ванильный экстракт', 'Кокосовое масло'],
    weight: 135,
    inStock: true,
    stockQuantity: 40,
    featured: false,
    rating: { average: 4.7, count: 94 },
    tags: ['уют', 'увлажнение', 'ваниль']
  },
  {
    name: 'Океанская волна',
    description: 'Расслабляющая бомбочка с морским ароматом. Помогает снять напряжение и восстановить силы.',
    price: 260,
    category: 'bombs',
    images: ['/images/bomb-ocean.jpg'],
    colors: ['Голубой', 'Бирюзовый'],
    scents: ['Океан'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Морская соль', 'Эфирное масло моря'],
    weight: 160,
    inStock: true,
    stockQuantity: 25,
    featured: true,
    rating: { average: 4.8, count: 112 },
    tags: ['расслабление', 'море', 'восстановление']
  },

  // Мыло ручной работы
  {
    name: 'Медовое мыло',
    description: 'Натуральное мыло с медом и прополисом. Отлично увлажняет и питает кожу.',
    price: 180,
    category: 'soap',
    images: ['/images/soap-honey.jpg'],
    colors: ['Золотистый', 'Кремовый'],
    scents: ['Мёд'],
    ingredients: ['Оливковое масло', 'Мёд', 'Прополис', 'Кокосовое масло'],
    weight: 100,
    inStock: true,
    stockQuantity: 35,
    featured: true,
    rating: { average: 4.9, count: 203 },
    tags: ['увлажнение', 'питание', 'мёд']
  },
  {
    name: 'Кофейное мыло',
    description: 'Скрабирующее мыло с кофе. Отлично очищает и тонизирует кожу.',
    price: 160,
    category: 'soap',
    images: ['/images/soap-coffee.jpg'],
    colors: ['Коричневый', 'Тёмно-коричневый'],
    scents: ['Кофе'],
    ingredients: ['Кофейная гуща', 'Кокосовое масло', 'Оливковое масло', 'Эфирное масло кофе'],
    weight: 90,
    inStock: true,
    stockQuantity: 50,
    featured: false,
    rating: { average: 4.6, count: 87 },
    tags: ['скраб', 'тонизирование', 'кофе']
  },
  {
    name: 'Лавандовое мыло',
    description: 'Успокаивающее мыло с лавандой. Идеально для чувствительной кожи.',
    price: 170,
    category: 'soap',
    images: ['/images/soap-lavender.jpg'],
    colors: ['Фиолетовый', 'Лавандовый'],
    scents: ['Лаванда'],
    ingredients: ['Лавандовое масло', 'Оливковое масло', 'Кокосовое масло', 'Лепестки лаванды'],
    weight: 85,
    inStock: true,
    stockQuantity: 45,
    featured: false,
    rating: { average: 4.7, count: 134 },
    tags: ['успокоение', 'чувствительная кожа', 'лаванда']
  },
  {
    name: 'Цитрусовое мыло',
    description: 'Освежающее мыло с цитрусовыми маслами. Отлично подходит для жирной кожи.',
    price: 150,
    category: 'soap',
    images: ['/images/soap-citrus.jpg'],
    colors: ['Жёлтый', 'Оранжевый'],
    scents: ['Цитрус'],
    ingredients: ['Эфирное масло лимона', 'Эфирное масло апельсина', 'Кокосовое масло', 'Оливковое масло'],
    weight: 80,
    inStock: true,
    stockQuantity: 60,
    featured: false,
    rating: { average: 4.5, count: 76 },
    tags: ['освежение', 'жирная кожа', 'цитрус']
  },
  {
    name: 'Розовое мыло',
    description: 'Нежное мыло с розовым маслом. Ухаживает за кожей и создает романтическое настроение.',
    price: 200,
    category: 'soap',
    images: ['/images/soap-rose.jpg'],
    colors: ['Розовый', 'Малиновый'],
    scents: ['Роза'],
    ingredients: ['Розовое масло', 'Оливковое масло', 'Кокосовое масло', 'Лепестки роз'],
    weight: 95,
    inStock: true,
    stockQuantity: 30,
    featured: true,
    rating: { average: 4.8, count: 167 },
    tags: ['уход за кожей', 'романтика', 'роза']
  },

  // Наборы
  {
    name: 'Набор "Романтический вечер"',
    description: 'Идеальный набор для романтического вечера. Включает лавандовую бомбочку и розовое мыло.',
    price: 450,
    category: 'sets',
    images: ['/images/set-romantic.jpg'],
    colors: ['Розовый', 'Фиолетовый'],
    scents: ['Лаванда', 'Роза'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Масло лаванды', 'Розовое масло'],
    weight: 250,
    inStock: true,
    stockQuantity: 20,
    featured: true,
    rating: { average: 4.9, count: 89 },
    tags: ['романтика', 'набор', 'вечер']
  },
  {
    name: 'Набор "Утренняя бодрость"',
    description: 'Набор для бодрого начала дня. Включает цитрусовую бомбочку и кофейное мыло.',
    price: 380,
    category: 'sets',
    images: ['/images/set-morning.jpg'],
    colors: ['Жёлтый', 'Коричневый'],
    scents: ['Цитрус', 'Кофе'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Эфирное масло апельсина', 'Кофейная гуща'],
    weight: 220,
    inStock: true,
    stockQuantity: 25,
    featured: false,
    rating: { average: 4.7, count: 67 },
    tags: ['бодрость', 'утро', 'набор']
  },
  {
    name: 'Набор "Спа-день"',
    description: 'Полный набор для домашнего спа. Включает океанскую бомбочку и медовое мыло.',
    price: 480,
    category: 'sets',
    images: ['/images/set-spa.jpg'],
    colors: ['Голубой', 'Золотистый'],
    scents: ['Океан', 'Мёд'],
    ingredients: ['Сода пищевая', 'Лимонная кислота', 'Морская соль', 'Мёд'],
    weight: 260,
    inStock: true,
    stockQuantity: 15,
    featured: true,
    rating: { average: 4.8, count: 123 },
    tags: ['спа', 'расслабление', 'набор']
  }
];

// Создание админа
const createAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@fizzblizz.com' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const admin = new User({
        email: 'admin@fizzblizz.com',
        password: hashedPassword,
        name: 'Администратор',
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Администратор создан');
    }
  } catch (error) {
    console.error('❌ Ошибка создания администратора:', error);
  }
};

// Создание тестового пользователя
const createTestUser = async () => {
  try {
    const userExists = await User.findOne({ email: 'user@test.com' });
    if (!userExists) {
      const hashedPassword = await bcrypt.hash('user123', 12);
      const user = new User({
        email: 'user@test.com',
        password: hashedPassword,
        name: 'Тестовый пользователь',
        role: 'user'
      });
      await user.save();
      console.log('✅ Тестовый пользователь создан');
    }
  } catch (error) {
    console.error('❌ Ошибка создания тестового пользователя:', error);
  }
};

// Заполнение товарами
const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(productsData);
      console.log('✅ Товары добавлены в базу данных');
    } else {
      console.log('ℹ️ Товары уже существуют в базе данных');
    }
  } catch (error) {
    console.error('❌ Ошибка добавления товаров:', error);
  }
};

// Основная функция заполнения
const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fizz-blizz');
    console.log('🔗 Подключение к MongoDB установлено');

    await createAdmin();
    await createTestUser();
    await seedProducts();

    console.log('🎉 База данных успешно заполнена!');
    console.log('\n📋 Данные для входа:');
    console.log('👨‍💼 Админ: admin@fizzblizz.com / admin123');
    console.log('👤 Пользователь: user@test.com / user123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка заполнения базы данных:', error);
    process.exit(1);
  }
};

// Запуск заполнения
seedDatabase();
