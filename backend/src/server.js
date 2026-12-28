import 'dotenv/config';
import app from './app.js';
import { assertJwtConfig } from './utils/jwt.util.js';

const PORT = process.env.PORT || 3000;

assertJwtConfig();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
