async function get(url) {
    const respons = await fetch(url);
    if (respons.status !== 200) // OK
        throw new Error(respons.status);
    return await respons.json(); // parser til js objekt/array
}

async function post(url, objekt) {
    const respons = await fetch(url, {
        method: "POST",
        body: JSON.stringify(objekt), // laver js objekt til JSON
        headers: { 'Content-Type': 'application/json' }
    });
    if (respons.status !== 201) // Created
        throw new Error(respons.status);
    return await respons.json();
}

export async function addPlayer(objekt) {
    try {
        return await post('/addPlayer', objekt);
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getThrowCount() {
    try {
        return await get('/getThrowCount');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getDicesHeld() {
    try {
        return await get('/getDicesHeld');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function resetDicesHeld() {
    try {
        let response = await post('/resetDicesHeld');
        console.log(response);
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function throwDices(dicesHeld) {
    try {
        return await post('/throwDices', {dicesHeld: dicesHeld});
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function holdDice(index) {
    try {
        let response = await post('/holdDice', {diceHeld: index});
        console.log(response);
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function showResults() {
    try {
        return await get('/showResults');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function saveFieldtoPointFields(inputId, value) {
    try {
        let response = await post('/savePoints', { inputId, value });
        console.log(response);
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getSum() {
    try {
        return await get('/getSum');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getBonus() {
    try {
        return await get('/getBonus');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getTotal() {
    try {
        return await get('/getTotal');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function resetThrowCount() {
    try {
        let response = await post('/resetThrowCount');
        console.log(response);
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getPlayers() {
    try {
        return await get('/players');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getPlayersSorted() {
    try {
        return await get('/getPlayersSorted');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function updatePlayerStatus() {
    try {
        let response = await post('/updatePlayerStatus');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function getPlayer() {
    try {
        return await get('/getPlayer');
    } catch (fejl) {
        console.log(fejl);
    }
}

export async function updatePlayerLocked(playerName, locked) {
    try {
        let response = await post('/updatePlayerLocked', {playerName,locked});
        console.log(response);
    } catch (fejl) {
        console.log(fejl);
    }

}




