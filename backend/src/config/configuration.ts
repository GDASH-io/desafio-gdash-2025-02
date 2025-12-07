export default () => ({
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/gdash',
  NEST_PORT: parseInt(process.env.NEST_PORT || '3000', 10),
  JWT_SECRET: process.env.JWT_SECRET || 'trocar_essa_senha',
});
