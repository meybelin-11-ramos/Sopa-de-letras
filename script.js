document.addEventListener("DOMContentLoaded", () => {
  console.log("script.js cargado ✅"); // revisa la consola en GitHub Pages
  const sopa = document.getElementById("sopa");
  const generar = document.getElementById("generar");
  const palabrasInput = document.getElementById("palabras");
  const listaPalabrasDiv = document.getElementById("palabras-lista");
  const botonModo = document.getElementById("modo");

  const gridSize = 12;
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let matriz = [];
  let seleccionadas = [];
  let palabras = [];
  let esModerador = false;

  function generarSopa() {
    sopa.innerHTML = "";
    listaPalabrasDiv.innerHTML = "";
    palabras = palabrasInput.value.toUpperCase().split(",").map(p => p.trim()).filter(Boolean);

    palabras.forEach(p => {
      const span = document.createElement("span");
      span.textContent = p;
      listaPalabrasDiv.appendChild(span);
    });

    matriz = Array.from({ length: gridSize }, () => Array.from({ length: gridSize }, () => ""));

    palabras.forEach(palabra => colocarPalabra(palabra));

    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        if (matriz[i][j] === "") matriz[i][j] = letras[Math.floor(Math.random() * letras.length)];
      }
    }

    sopa.style.gridTemplateColumns = `repeat(${gridSize}, 2rem)`;
    matriz.flat().forEach((letra, index) => {
      const celda = document.createElement("div");
      celda.classList.add("letra");
      celda.textContent = letra;
      celda.dataset.index = index;
      sopa.appendChild(celda);
    });
  }

  function colocarPalabra(palabra) {
    const direcciones = [
      [0, 1], [0, -1], [1, 0], [-1, 0],
      [1, 1], [-1, -1], [1, -1], [-1, 1]
    ];
    let colocada = false, intentos = 0;
    while (!colocada && intentos < 200) {
      intentos++;
      const [dx, dy] = direcciones[Math.floor(Math.random() * direcciones.length)];
      const fila = Math.floor(Math.random() * gridSize);
      const col = Math.floor(Math.random() * gridSize);
      if (puedeColocarse(palabra, fila, col, dx, dy)) {
        for (let i = 0; i < palabra.length; i++) {
          matriz[fila + i * dx][col + i * dy] = palabra[i];
        }
        colocada = true;
      }
    }
    if (!colocada) console.warn("No se pudo colocar:", palabra);
  }

  function puedeColocarse(palabra, fila, col, dx, dy) {
    for (let i = 0; i < palabra.length; i++) {
      const x = fila + i * dx, y = col + i * dy;
      if (x < 0 || x >= gridSize || y < 0 || y >= gridSize) return false;
      if (matriz[x][y] !== "" && matriz[x][y] !== palabra[i]) return false;
    }
    return true;
  }

  sopa.addEventListener("click", (e) => {
    if (!e.target.classList.contains("letra")) return;
    const celda = e.target;
    celda.classList.toggle("seleccionada");
    const index = parseInt(celda.dataset.index);
    const fila = Math.floor(index / gridSize);
    const col = index % gridSize;
    const letra = matriz[fila][col];
    if (celda.classList.contains("seleccionada")) seleccionadas.push(letra);
    else seleccionadas.splice(seleccionadas.indexOf(letra), 1);
    verificarPalabra();
  });

  function verificarPalabra() {
    const palabraFormada = seleccionadas.join("");
    const palabraInvertida = seleccionadas.slice().reverse().join("");
    if (palabras.includes(palabraFormada) || palabras.includes(palabraInvertida)) {
      marcarEncontrada(palabraFormada);
    }
  }

  function marcarEncontrada(palabra) {
    const letrasSeleccionadas = document.querySelectorAll(".letra.seleccionada");
    letrasSeleccionadas.forEach(l => { l.classList.remove("seleccionada"); l.classList.add("encontrada"); });
    const spans = listaPalabrasDiv.querySelectorAll("span");
    spans.forEach(s => {
      if (s.textContent === palabra || s.textContent === palabra.split("").reverse().join("")) s.classList.add("encontrada");
    });
    seleccionadas = [];
  }

  botonModo.addEventListener("click", () => {
    if (!esModerador) {
      const clave = prompt("Introduce la contraseña del moderador:");
      if (clave === "admin123") { esModerador = true; palabrasInput.removeAttribute("readonly"); botonModo.textContent = "Modo moderador 🟢"; botonModo.classList.add("activo"); }
      else alert("Contraseña incorrecta ❌");
    } else {
      esModerador = false; palabrasInput.setAttribute("readonly", true); botonModo.textContent = "Modo moderador 🔒"; botonModo.classList.remove("activo");
    }
  });

  generar.addEventListener("click", generarSopa);
  generarSopa();
});
