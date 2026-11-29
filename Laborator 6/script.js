
// 1. Preluarea elementelor HTML
const elevForm = document.getElementById("elevForm");

const numeInput = document.getElementById("nume");
const varstaInput = document.getElementById("varsta");
const grupaInput = document.getElementById("grupa");
const emailInput = document.getElementById("email");

const listaElevi = document.getElementById("listaElevi");
const totalElevi = document.getElementById("totalElevi");
const mesajEroare = document.getElementById("mesajEroare");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const searchInput = document.getElementById("searchInput");


// 2. Tabloul în care păstrăm elevii
let elevi = JSON.parse(localStorage.getItem("elevi")) || [];

// ID-ul elevului care este editat
let elevEditat = null;


// 3. Funcția de salvare în Local Storage
function salveazaElevi() {
    localStorage.setItem("elevi", JSON.stringify(elevi));
}


// 4. Funcția de afișare a elevilor
function afiseazaElevi(lista = elevi) {

    // Golim containerul înainte de afișare
    listaElevi.innerHTML = "";

    // Actualizăm numărul total de elevi
    totalElevi.textContent = `Total elevi: ${elevi.length}`;

    // Verificăm dacă există elevi
    if (lista.length === 0) {

        const mesaj = document.createElement("p");
        mesaj.className = "empty-message";

        if (elevi.length === 0) {
            mesaj.textContent = "Nu există elevi înregistrați.";
        } else {
            mesaj.textContent = "Nu a fost găsit niciun elev.";
        }

        listaElevi.appendChild(mesaj);
        return;
    }

    // Parcurgem tabloul de elevi
    lista.forEach(function(elev) {

        // Creăm coloana cardului
        const coloana = document.createElement("div");
        coloana.className = "col-md-6 col-lg-4";

        // Creăm cardul
        const card = document.createElement("div");
        card.className = "student-card";

        // Numele elevului
        const titlu = document.createElement("h3");
        titlu.textContent = elev.nume;

        // Vârsta elevului
        const varsta = document.createElement("p");
        varsta.textContent = `Vârstă: ${elev.varsta} ani`;

        // Grupa sau clasa
        const grupa = document.createElement("p");
        grupa.textContent = `Grupă / Clasă: ${elev.grupa}`;

        // E-mailul elevului
        const email = document.createElement("p");
        email.textContent = `E-mail: ${elev.email}`;

        // Container pentru butoane
        const butoane = document.createElement("div");
        butoane.className = "d-flex gap-2 mt-3";

        // Buton de editare
        const editBtn = document.createElement("button");
        editBtn.textContent = "Editează";
        editBtn.className = "btn btn-edit";

        editBtn.addEventListener("click", function() {
            editeazaElev(elev.id);
        });

        // Buton de ștergere
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Șterge";
        deleteBtn.className = "btn btn-delete";

        deleteBtn.addEventListener("click", function() {
            stergeElev(elev.id);
        });

        // Adăugăm butoanele în container
        butoane.appendChild(editBtn);
        butoane.appendChild(deleteBtn);

        // Adăugăm elementele în card
        card.appendChild(titlu);
        card.appendChild(varsta);
        card.appendChild(grupa);
        card.appendChild(email);
        card.appendChild(butoane);

        // Adăugăm cardul în coloană
        coloana.appendChild(card);

        // Adăugăm coloana în pagină
        listaElevi.appendChild(coloana);
    });
}


// 5. Adăugarea unui elev prin formular
elevForm.addEventListener("submit", function(event) {

    // Oprim reîncărcarea paginii
    event.preventDefault();

    // Preluăm valorile din formular
    const nume = numeInput.value.trim();
    const varsta = Number(varstaInput.value);
    const grupa = grupaInput.value.trim();
    const email = emailInput.value.trim();

    // Verificăm dacă toate câmpurile sunt completate
    if (!nume || !grupa || !email || !varstaInput.value) {

        mesajEroare.textContent = "Completează toate câmpurile!";
        return;
    }

    // Verificăm dacă vârsta este un număr întreg pozitiv
    if (!Number.isInteger(varsta) || varsta <= 0) {

        mesajEroare.textContent =
            "Vârsta trebuie să fie un număr întreg pozitiv!";

        return;
    }

    // Verificăm formatul adresei de e-mail
    const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatEmail.test(email)) {

        mesajEroare.textContent =
            "Introdu o adresă de e-mail validă!";

        return;
    }

    // Ștergem mesajul de eroare dacă datele sunt corecte
    mesajEroare.textContent = "";


    // Verificăm dacă edităm sau adăugăm un elev
    if (elevEditat !== null) {

        // Căutăm poziția elevului în tablou
        const index = elevi.findIndex(function(elev) {
            return elev.id === elevEditat;
        });

        // Actualizăm datele elevului
        if (index !== -1) {

            elevi[index].nume = nume;
            elevi[index].varsta = varsta;
            elevi[index].grupa = grupa;
            elevi[index].email = email;
        }

        // Încheiem editarea
        elevEditat = null;

        submitBtn.textContent = "Adaugă elev";
        cancelBtn.hidden = true;

    } else {

        // Creăm un obiect nou pentru elev
        const elevNou = {
            id: Date.now(),
            nume: nume,
            varsta: varsta,
            grupa: grupa,
            email: email
        };

        // Adăugăm elevul în tablou
        elevi.push(elevNou);
    }

    // Salvăm modificările în Local Storage
    salveazaElevi();

    // Afișăm lista actualizată
    afiseazaElevi();

    // Resetăm formularul
    elevForm.reset();
});


// 6. Funcția de ștergere a unui elev
function stergeElev(id) {

    // Păstrăm toți elevii în afară de cel selectat
    elevi = elevi.filter(function(elev) {
        return elev.id !== id;
    });

    // Salvăm și actualizăm lista
    salveazaElevi();
    afiseazaElevi();

    // Dacă ștergem elevul care era editat
    if (elevEditat === id) {
        anuleazaEditarea();
    }
}


// 7. Funcția de editare a unui elev
function editeazaElev(id) {

    // Căutăm elevul după ID
    const elev = elevi.find(function(elev) {
        return elev.id === id;
    });

    if (elev) {

        // Introducem datele existente în formular
        numeInput.value = elev.nume;
        varstaInput.value = elev.varsta;
        grupaInput.value = elev.grupa;
        emailInput.value = elev.email;

        // Reținem ID-ul elevului editat
        elevEditat = id;

        // Modificăm textul butonului
        submitBtn.textContent = "Salvează modificările";

        // Afișăm butonul de anulare
        cancelBtn.hidden = false;

        mesajEroare.textContent = "";

        // Deplasăm pagina către formular
        elevForm.scrollIntoView({
            behavior: "smooth"
        });
    }
}


// 8. Funcția de anulare a editării
function anuleazaEditarea() {

    elevEditat = null;

    elevForm.reset();

    submitBtn.textContent = "Adaugă elev";
    cancelBtn.hidden = true;

    mesajEroare.textContent = "";
}


// Eveniment pentru butonul de anulare
cancelBtn.addEventListener("click", anuleazaEditarea);


// 9. Căutarea elevilor după nume și prenume
searchInput.addEventListener("input", function() {

    // Preluăm textul căutat
    const cautare = searchInput.value.toLowerCase().trim();

    // Filtrăm elevii
    const eleviFiltrati = elevi.filter(function(elev) {

        return elev.nume.toLowerCase().includes(cautare);
    });

    // Afișăm doar rezultatele găsite
    afiseazaElevi(eleviFiltrati);
});


// 10. Ștergerea tuturor elevilor
deleteAllBtn.addEventListener("click", function() {

    // Verificăm dacă există elevi
    if (elevi.length === 0) {

        alert("Nu există elevi de șters!");
        return;
    }

    // Cerem confirmarea utilizatorului
    const confirmare = confirm(
        "Sigur dorești să ștergi toți elevii?"
    );

    if (confirmare) {

        // Golim tabloul
        elevi = [];

        // Salvăm și actualizăm lista
        salveazaElevi();
        afiseazaElevi();

        // Resetăm formularul și căutarea
        anuleazaEditarea();
        searchInput.value = "";
    }
});


// 11. Afișarea elevilor la încărcarea paginii
afiseazaElevi();
