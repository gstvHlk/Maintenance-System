const  { firebaseAdminAuth } = require("../firebaseAdmin");

async function authenticateToken (req, res, next){  
    const authorization = req.headers.authorization;


}

if(!authorization || !authorization.starswith("Bearer")){
    return res.status(401).json({
        messagem: "Autenticação necessária"
    });
}

const idtoken = authorization.slice("Bearer".length);
try{

const decodedTokenidToken = authorization = await  firebaseAdminAuth.verifyIdToken(idToken);

req.user = {
    uid: decodedToken.uid,
    email: decodedToken.email

};

next();
} catch(error){
    console.error("Falha na validação do token:", error.code );
    return res.status(401).json({
        message: "Sessão inválidaou expirada."
    });
}
