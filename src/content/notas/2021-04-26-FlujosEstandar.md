---
titulo: "Flujos Estándar"
tema: Lenguaje C y C++
autor: Ezequiel Werner
etiquetas: [Corrección, Files]
---

STDIN, STDOUT y STDERR son flujos de datos, tratados como archivos en UNIX.
Los tres están conectados con el proceso padre (comúnmente la terminal), pero
ninguno está conectado con un periférico: STDIN no es el teclado ni STDOUT la 
pantalla. La confusión se da porque la terminal es una aplicación interactiva
que maneja eventos de teclado y muestra una ventana en la pantalla.
