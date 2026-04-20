import { getDicesHeld, getThrowCount, resetDicesHeld, throwDices,holdDice, showResults, saveFieldtoPointFields, getSum, getBonus, getTotal, addPlayer, resetThrowCount, getPlayers, getPlayersSorted, updatePlayerStatus, getPlayer, updatePlayerLocked} from './yatzylogic.js';

// for at kunne finde filstierne til imports:
import { fileURLToPath } from 'url'; // konverter import.meta.url til en filsti, så filens placering kan findes
import path from 'path'; // så der kan arbejdes med filstier
const __filename = fileURLToPath(import.meta.url); // fuld sti til den aktuelle (shopapp.js)
const __dirname = path.dirname(__filename); // mappen, hvor filen ligger (bruges til views og filer)

// server opsætning
import express, { request, response } from 'express';
const app = express();

const port = 8000;

app.use(express.json());
app.use(express.static(__dirname)); // hele mappen hvor serveren ligger i bliver tilgængelig for browsern

// session opsætning
import sessions from 'express-session';
app.use(sessions({
    secret: 'hemmelig',
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 20 }, // maks 20 min
    resave: false
}));

// indang til spil
app.get('/yatzy', async (request, response) => {
    response.sendFile(path.resolve(__dirname + "\\yatzystart.html"))
})

app.get('/players',(request,response) => {
    let players = getPlayers();
    //console.log("server players: ", players);
    response.status(200).json(players);
});


// tilføjer spiller til session
app.post('/addPlayer', (request, response) => {
    const name = request.body.name; // henter name fra browser (klient)
    request.session.player = name; // gemmer spilleren i sessionen
    let result = addPlayer(name);
    response.status(201).json(result);
});

app.get('/getThrowCount', (request, response) => {
    let throwCount = getThrowCount(request.session.player);
    response.status(200).json(throwCount);
    //response.status(200).send(throwCount);
});

app.get('/getDicesHeld', (request, response) => {
    let dicesHeld = getDicesHeld(request.session.player);
    response.status(200).json(dicesHeld);
    //response.status(200).send([dicesHeld]);
});

app.post('/resetDicesHeld', (request, response) => {
    let result = resetDicesHeld(request.session.player);
    response.status(201).json(result);
});

app.post('/throwDices', (request, response) => {
    let dices = request.body.dicesHeld; // henter fra klient
    let result = throwDices(dices, request.session.player);
    response.status(201).json(result);
    //response.status(201).send([result]);
});

app.post('/holdDice', (request,response) => {
    let indexOfDice = request.body.diceHeld; // henter fra klient
    let result = holdDice(indexOfDice, request.session.player);
    response.status(201).json(result);
    //response.status(201).send(result);

});

app.get('/showResults', (request,response) => {
    let results = showResults(request.session.player);
    response.status(200).json(results);
    //response.status(200).send([results]);
});

app.post('/savePoints',(request,response) => {
    let input = request.body.inputId;
    let value = request.body.value;

    let result = saveFieldtoPointFields(input,value,request.session.player);
    response.status(201).json(result);
    //response.status(201).send(result);
});

app.get('/getSum', (request,response) => {
    let result = getSum(request.session.player);
    //console.log("sum fra server: ", result);
    response.status(200).json(result);
});

app.get('/getBonus', (request,response) => {
    let result = getBonus(request.session.player);
    response.status(200).json(result);
});

app.get('/getTotal', (request,response) => {
    let result = getTotal(request.session.player);
    //console.log("total fra server: ", result);
    response.status(200).json(result);
});

app.post('/resetThrowCount',(request,response) => {
    let result = resetThrowCount(request.session.player);
    response.status(201).json(result);
})

app.get('/getPlayersSorted', (request,response) => {
    let result = getPlayersSorted();
    response.status(200).json(result);
});

app.post('/updatePlayerStatus', (request,response) => {
    let result = updatePlayerStatus(request.session.player);
    response.status(201).json(result);
})

app.get('/getPlayer', (request,response) => {
    let result = getPlayer(request.session.player);
    response.status(200).json(result);
})

app.post('/updatePlayerLocked', (request, response) => {
    const {playerName, locked} = request.body;
    let result = updatePlayerLocked(playerName, locked);
    response.status(201).json(result);
});


app.listen(port);
console.log('Lytter på port ' + port + ' ...');