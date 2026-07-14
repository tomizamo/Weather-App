<!DOCTYPE html>
<html lang="en">
    <head>
    <meta charset="UTF-8">
    <title>Weather App - zlabs</title>
</head>
<body>
<section class="container">
    <div class="input_section">
        <input type="text" class="input_field" id="input_field" placeholder="Enter City Name">
            <input type="text" class="input_field" id="input_field2" placeholder="Enter Country Name">
    </div>
    <button class="button_search" id="button_search">Search</button>
    <!-- FIX 1: el id acá decía "diplay_clima" (sin la "s") pero en el JS buscabas
         "display_clima". Como no coincidían, document.getElementById devolvía null
         y displayClima.innerHTML tiraba error. Lo corregí a "display_clima". -->
    <div class="display_clima" id="display_clima">

    </div>
</section>
</body>
</html>
<script>
    const inputCiudad = document.getElementById('input_ciudad');
    const inputPais = document.getElementById('input_pais');

    const botonBusqueda = document.getElementById('button_search');
    const displayClima = document.getElementById('display_clima')

    // AGREGADO: te faltaba capturar los inputs. Sin esto, inputCiudad no existía
    // y el addEventListener de más abajo (que ya me habías pasado) rompía.
    const inputCiudad = document.getElementById('input_field');
    const inputPais = document.getElementById('input_field2'); // capturado, no lo uso todavía en la búsqueda

    const botonBusqueda = document.getElementById('button_search');
    const displayClima = document.getElementById('display_clima');

    async function buscarClima(ciudad) {
    try {
    displayClima.innerHTML = "Buscando coordenadas"

    const Geocoding = `https://geocoding-api.open-meteo.com/v1/search?name=${ciudad}&count=1&language=es&format=json`;
    const responseGeocoding = await fetch(Geocoding);
    const dataGeocoding = await responseGeocoding.json();

    if (!dataGeocoding.results || dataGeocoding.results.length === 0) {
    displayClima.innerHTML = `<span style="color: red;">Ciudad no encontrada.</span>`;
    return;
}

    const latitud = dataGeocoding.results[0].latitude;
    const longitud = dataGeocoding.results[0].longitude;
    const nombreReal = dataGeocoding.results[0].name;
    const pais = dataGeocoding.results[0].country;

    displayClima.innerHTML = `<span style="color: green;">Analizando atmosfera</span>`;

    const OpenMeteo = `https://api.open-meteo.com/v1/forecast?latitude=${latitud}&longitude=${longitud}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,wind_direction_10m,weather_code,visibility`;
    const responseOpenMeteo = await fetch(OpenMeteo);
    const dataOpenMeteo = await responseOpenMeteo.json();

    // FIX 2: acá decía "datosClima" en las 7 líneas, pero esa variable nunca existió.
    // Vos guardaste la respuesta en "dataOpenMeteo" un par de líneas arriba.
    // Cambié SOLO la referencia rota (datosClima -> dataOpenMeteo), no inventé
    // nombres nuevos, uso el mismo que vos ya habías definido.
    const temperatura = dataOpenMeteo.current.temperature_2m;
    const humedad = dataOpenMeteo.current.relative_humidity_2m;
    const sensacionTermica = dataOpenMeteo.current.apparent_temperature;
    const vientoVelocidad = dataOpenMeteo.current.wind_speed_10m;
    const vientoDireccion = dataOpenMeteo.current.wind_direction_10m;
    const weatherCode = dataOpenMeteo.current.weather_code;
    const visibilidad = dataOpenMeteo.current.visibility;

    // ==========================================
    // A partir de acá es el bloque que vos pasaste, tal cual.
    // ==========================================

    // PASO C: Guardamos la ciudad exitosa en la memoria del navegador
    localStorage.setItem('ultimaUbicacion', ciudad);

    // PASO D: Inyectamos los datos en la pantalla
    displayClima.innerHTML = `
                <div class="clima-bloque">
                    <h3 class="font-mono">${nombreReal}, ${pais}</h3>
                    <p class="font-mono">TEMP: ${temperatura}°C</p>
                    <p class="font-mono">WIND: ${vientoVelocidad} km/h</p>
                    <p class="font-mono">DIR: ${vientoDireccion}°</p>
                </div>
            `;

} catch (error) {
    console.error("Fallo de red:", error);
    displayClima.innerHTML = "<span style='color: red;'>Error de conexión.</span>";
}
}


    botonBusqueda.addEventListener('click', () => {
    const ciudadIngresada = inputCiudad.value.trim();
    if (ciudadIngresada !== "") {
    buscarClima(ciudadIngresada);
} else {
    displayClima.innerHTML = "<span style='color: orange;'>Por favor ingresa una ciudad.</span>";
}
});

    // Cuando la página carga por primera vez, verificamos si hay una ciudad guardada
    window.addEventListener('load', () => {
    // Buscamos en el disco duro del navegador
    const ciudadGuardada = localStorage.getItem('ultimaUbicacion');

    if (ciudadGuardada) {
    // Si hay una ciudad guardada, la ponemos en el input y buscamos automáticamente
    inputCiudad.value = ciudadGuardada;
    buscarClima(ciudadGuardada);
} else {
    // Si es la primera vez que entra a la app, podemos poner un estado por defecto
    displayClima.innerHTML = "Esperando coordenadas de ingreso...";
}
});
</script>
