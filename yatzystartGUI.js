import { addPlayer, getPlayers, getPlayersSorted } from './yatzyfacade.js';

document.querySelector("#players").innerHTML = await visSpillere();
document.querySelector("#scoreboard").innerHTML = await scoreboard();


let startKnap = document.querySelector("#startKnap");
if (startKnap) {
    startKnap.onclick = async () => {
        let added = await addPlayer({ name: document.querySelector('#playerName').value });
        if (added == true) {
            getNavn();
            window.location.href = "yatzy.html"; // opdatere siden
        } else {
            alert("Spillernavnet findes allerede. Prøv igen");
        }

    }
}

async function visSpillere() {
    let tabel = '<table>';
    let overskrifter = ['Navn', 'Aktuel score', 'Status'];

    tabel += '<tr>';
    for (let i = 0; i < overskrifter.length; i++) {
        tabel += '<th>' + overskrifter[i] + '</th>';
    }
    tabel += '</tr>';

    // players
    let players = await getPlayers();
    let antal = 0;
    console.log("gui players: ", players);

    for (let key in players) {
        let p = players[key];
        //console.log("Spiller", p);

        if (p.isActive === true || p.isActive === "true") {
            antal++;

            tabel += '<tr>';
            tabel += '<td>' + p.name + '</td>';
            tabel += '<td>' + p.pointFields["total"] + '</td>';
            tabel += '<td>Aktiv</td>';
            tabel += '</tr>';
        }

    }
    tabel += '</table>';

    document.getElementById("aktivespillere").textContent = "Antal aktive spillere på server: " + antal;
    return tabel;
}

async function scoreboard() {
    let tabel = '<table>';
    let overskrifter = ['Placering', 'Navn', 'Samlet score', 'Status'];

    tabel += '<tr>';
    for (let i = 0; i < overskrifter.length; i++) {
        tabel += '<th>' + overskrifter[i] + '</th>';
    }
    tabel += '</tr>';

    let players = await getPlayersSorted();
    let antalFake = 0;
    let placering = 0;

    for (let i = 0; i < players.length; i++) {
        antalFake++;
        placering++;

        tabel += '<tr>';
        tabel += '<td>' + placering + '</td>';
        tabel += '<td>' + players[i].name + '</td>';
        tabel += '<td>' + players[i].pointFields["total"] + '</td>';
        tabel += '<td>Afsluttet</td>';
        tabel += '</tr>';


    }

    tabel += '</table>';
    document.getElementById("ikkeaktivespillere").textContent = "Antal ikke aktive spillere på server: " + antalFake;

    return tabel;
}

function getNavn() {
    let navn = document.getElementById("playerName").value;
    sessionStorage.setItem("name", navn);
}




