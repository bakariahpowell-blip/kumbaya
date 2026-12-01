import {json} from './identity.mjs';
export default async function(){const domain=process.env.AUTH0_DOMAIN,audience=process.env.AUTH0_AUDIENCE,clientId=process.env.AUTH0_CLIENT_ID;return json({domain,audience,clientId,enabled:!!(domain&&audience&&clientId)});}
