const track = document.getElementById('gallery-track'); // поиск контейнера галереи по ID
const next = document.getElementById('gallery-next');   // поиск кнопки «Листай» по ID

let dragging = false;  // состояние перетаскивания (изначально выключено)
let startX = 0;        // начальная координата курсора по горизонтали
let startScroll = 0;   // начальное положение прокрутки галереи

/* --- Нажатие мыши --- */

track.addEventListener('pointerdown', (event) => { // отслеживание нажатия на галерею
    if (event.pointerType !== 'mouse' || event.button !== 0) return; // только левая кнопка мыши
    dragging = true;                               // начало перетаскивания
    startX = event.clientX;                         // запоминание координаты курсора
    startScroll = track.scrollLeft;                 // запоминание текущей прокрутки
    track.classList.add('is-dragging');              // добавление CSS-класса перетаскивания
    track.setPointerCapture(event.pointerId);       // захват курсора за пределами галереи
});

/* --- Перемещение мыши --- */

track.addEventListener('pointermove', (event) => { // отслеживание движения курсора
    if (!dragging || event.pointerType !== 'mouse') return; // проверка активности перетаскивания мышью
    track.scrollLeft = startScroll - (event.clientX - startX); // прокрутка на расстояние движения курсора
});

/* --- Остановка перетаскивания --- */

function stopDragging() {                         // функция остановки перетаскивания
    dragging = false;                              // отключение режима перетаскивания
    track.classList.remove('is-dragging');          // удаление CSS-класса перетаскивания
}

track.addEventListener('pointerup', stopDragging);           // остановка при отпускании мыши
track.addEventListener('pointercancel', stopDragging);       // остановка при отмене действия
track.addEventListener('lostpointercapture', stopDragging);  // остановка при потере захвата указателя

/* --- Кнопка «Листай» --- */

next.addEventListener('click', () => {             // отслеживание нажатия на кнопку
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft; // расстояние между началами двух фотографий
    const end = track.scrollWidth - track.clientWidth; // вычисление максимальной прокрутки
    const target = track.scrollLeft >= end - 2 ? 0 : track.scrollLeft + step; // в конце — возврат в начало, иначе — следующий шаг
    track.scrollTo({ left: target, behavior: 'smooth' }); // плавная горизонтальная прокрутка
});