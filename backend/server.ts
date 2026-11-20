import 'dotenv/config';
import { app } from './src/app';

app.listen(Number(process.env.PORT) || 3000, () => {
    console.log('API listening on port ' + (Number(process.env.PORT) || 3000));
});