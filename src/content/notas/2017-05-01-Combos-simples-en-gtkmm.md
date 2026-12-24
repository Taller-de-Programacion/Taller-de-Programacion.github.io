---
titulo: "Combos simples en gtkmm"
tema: Interfaces gráficas con GTK+ y gtkmm
autor: Pablo Roca
etiquetas: [gtkmm]
---

Agregamos un [combo](https://developer.gnome.org/gtkmm-tutorial/stable/chapter-combobox.html.en) simple que admite sólo los textos que mostrará (string). Este caso se simplifica en gran medida si utilizamos un [combo de texto](https://developer.gnome.org/gtkmm-tutorial/stable/combobox-example-simple.html.en) que hereda del combo original, ocultando la complejidad del esquema model-view y agregando funcionalidad sólo para textos.

Utilizamos la señal *changed* para mostrar el elemento elegido por el usuario a través de la salida estándar.

```cpp
/* vim: set et sw=4 sts=4 :
 *
 * Basado en un ejemplo de https://developer.gnome.org/gtkmm-tutorial/stable/sec-basics-simple-example.html.en
 *
 * Se compila con:
 * g++ main.cpp $(pkg-config --cflags --libs gtkmm-3.0)
 *
 */
 //Se incluyen todos los tipos de la librería (no óptimo) 
#include <gtkmm.h>
#include <iostream>
 //Función callback para la señal changed del combo. Muestra el valor actual por salida estándar
void on_combo_changed(Gtk::ComboBoxText* combo){
    std::cout << "Elemento elegido: " << combo->get_active_text() << std::endl;
}
  int main(int argc, char* argv[]){
  //Crea la aplicación de gtkmm sin nombre, contemplando argumentos externos
  //Admite un nombre como parámetro opcional para evitar ventanas duplicadas
  auto app = Gtk::Application::create(argc, argv);
   //Crea una ventana simple
  Gtk::Window ventana;
     //Crea el combo con sus items y un callback sobre la señal 'changed'
  Gtk::ComboBoxText combo;
  combo.append("Texto 1");
  combo.append("Texto 2");
  combo.append("Texto 3");
  combo.signal_changed().connect(sigc::bind(sigc::ptr_fun(&on_combo_changed), &combo));
    //Agrega el combo a la ventana y muestra el contenido
  ventana.add(combo);
  ventana.show_all();
   //Ejecuta la aplicación y bloquea hasta que el usuario decide salir
  return app->run(ventana);
}
```
