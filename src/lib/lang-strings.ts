import { LANGS, type Lang } from "@/lib/lang";
import zh from "@/lib/lang/zh";
import vi from "@/lib/lang/vi";
import ar from "@/lib/lang/ar";
import ht from "@/lib/lang/ht";
import pt from "@/lib/lang/pt";
import fr from "@/lib/lang/fr";
import hi from "@/lib/lang/hi";

/**
 * The app's own words in each language, keyed by the English the code is
 * written in. Written by hand, not by a model, because these are the words a
 * student reads on every screen. A missing entry falls back to the English.
 *
 * To add a string: write it in English in the component as t("..."), then
 * add the same English here with each translation. {name} marks a slot.
 * To add a language: add it to LANGS in lang.ts and a column here.
 */
type Row = Partial<Record<"es" | "uk" | "ru", string>>;

/** Later languages, one file each in lib/lang/, keyed by the same English. */
const BY_LANG: Partial<Record<Lang, Record<string, string>>> = { zh, vi, ar, ht, pt, fr, hi };

const STRINGS: Record<string, Row> = {
  // Menu sections and items (lib/nav.ts, SideNav, Header)
  Learn: { es: "Aprender", uk: "Навчання", ru: "Учёба" },
  Play: { es: "Jugar", uk: "Грати", ru: "Играть" },
  Rewards: { es: "Premios", uk: "Нагороди", ru: "Награды" },
  Classroom: { es: "Clase", uk: "Клас", ru: "Класс" },
  More: { es: "Más", uk: "Більше", ru: "Ещё" },
  Staff: { es: "Equipo", uk: "Команда", ru: "Команда" },
  Course: { es: "Curso", uk: "Курс", ru: "Курс" },
  Games: { es: "Juegos", uk: "Ігри", ru: "Игры" },
  "Live Arena": { es: "Arena en vivo", uk: "Арена наживо", ru: "Арена онлайн" },
  Review: { es: "Repaso", uk: "Повторення", ru: "Повторение" },
  "Test review": { es: "Revisar examen", uk: "Розбір контрольної", ru: "Разбор контрольной" },
  New: { es: "Nuevo", uk: "Нове", ru: "Новое" },
  Shop: { es: "Tienda", uk: "Магазин", ru: "Магазин" },
  "Bridgey House": { es: "Casa Bridgey", uk: "Будинок Bridgey", ru: "Дом Bridgey" },
  Leaderboard: { es: "Clasificación", uk: "Рейтинг", ru: "Рейтинг" },
  Achievements: { es: "Logros", uk: "Досягнення", ru: "Достижения" },
  "Your Wrapped": { es: "Tu resumen", uk: "Твій підсумок", ru: "Твои итоги" },
  "My classes": { es: "Mis clases", uk: "Мої класи", ru: "Мои классы" },
  Students: { es: "Estudiantes", uk: "Учні", ru: "Ученики" },
  "Find a tutor": { es: "Buscar tutor", uk: "Знайти репетитора", ru: "Найти репетитора" },
  Messages: { es: "Mensajes", uk: "Повідомлення", ru: "Сообщения" },
  "Group chats": { es: "Chats de grupo", uk: "Групові чати", ru: "Групповые чаты" },
  Calendar: { es: "Calendario", uk: "Календар", ru: "Календарь" },
  Notebook: { es: "Cuaderno", uk: "Зошит", ru: "Тетрадь" },
  Feedback: { es: "Comentarios", uk: "Відгук", ru: "Отзыв" },
  "Take the tour": { es: "Ver el recorrido", uk: "Пройти екскурсію", ru: "Пройти экскурсию" },
  "For schools": { es: "Para escuelas", uk: "Для шкіл", ru: "Для школ" },
  Workspace: { es: "Espacio de trabajo", uk: "Робочий простір", ru: "Рабочее место" },
  Admin: { es: "Administración", uk: "Адміністрування", ru: "Администрирование" },
  Continue: { es: "Continuar", uk: "Продовжити", ru: "Продолжить" },
  "Account settings": { es: "Configuración de la cuenta", uk: "Налаштування акаунта", ru: "Настройки аккаунта" },
  "Edit profile": { es: "Editar perfil", uk: "Редагувати профіль", ru: "Редактировать профиль" },
  "Open menu": { es: "Abrir menú", uk: "Відкрити меню", ru: "Открыть меню" },
  "Close menu": { es: "Cerrar menú", uk: "Закрити меню", ru: "Закрыть меню" },

  // Display menu (DisplayMenu.tsx)
  Language: { es: "Idioma", uk: "Мова", ru: "Язык" },
  Theme: { es: "Tema", uk: "Тема", ru: "Тема" },
  Light: { es: "Claro", uk: "Світла", ru: "Светлая" },
  Dark: { es: "Oscuro", uk: "Темна", ru: "Тёмная" },
  Device: { es: "Dispositivo", uk: "Пристрій", ru: "Устройство" },
  "Text size": { es: "Tamaño del texto", uk: "Розмір тексту", ru: "Размер текста" },
  Normal: { es: "Normal", uk: "Звичайний", ru: "Обычный" },
  Large: { es: "Grande", uk: "Великий", ru: "Крупный" },
  Largest: { es: "Muy grande", uk: "Найбільший", ru: "Самый крупный" },
  "Reduce motion": { es: "Reducir movimiento", uk: "Менше анімації", ru: "Меньше анимации" },
  "Stops animations, like your device's own setting.": {
    es: "Detiene las animaciones, como el ajuste de tu dispositivo.",
    uk: "Вимикає анімацію, як налаштування твого пристрою.",
    ru: "Отключает анимацию, как настройка твоего устройства.",
  },
  "Saved on this device, with or without an account.": {
    es: "Se guarda en este dispositivo, con o sin cuenta.",
    uk: "Зберігається на цьому пристрої, з акаунтом чи без.",
    ru: "Сохраняется на этом устройстве, с аккаунтом или без.",
  },
  "Problems are translated with every number kept exactly as written.": {
    es: "Los problemas se traducen sin cambiar ningún número.",
    uk: "Задачі перекладаються, а всі числа лишаються точно такими ж.",
    ru: "Задачи переводятся, а все числа остаются точно такими же.",
  },
  "Display: theme, text size, motion and language": {
    es: "Pantalla: tema, tamaño del texto, movimiento e idioma",
    uk: "Екран: тема, розмір тексту, анімація та мова",
    ru: "Экран: тема, размер текста, анимация и язык",
  },

  // Practice (PracticePanel.tsx)
  "Problem {n}": { es: "Problema {n}", uk: "Задача {n}", ru: "Задача {n}" },
  "Check answer": { es: "Comprobar", uk: "Перевірити", ru: "Проверить" },
  "Next problem": { es: "Siguiente problema", uk: "Наступна задача", ru: "Следующая задача" },
  "Show me how": { es: "Muéstrame cómo", uk: "Покажи як", ru: "Покажи как" },
  Hint: { es: "Pista", uk: "Підказка", ru: "Подсказка" },
  "Hint:": { es: "Pista:", uk: "Підказка:", ru: "Подсказка:" },
  "Skip this one": { es: "Saltar este", uk: "Пропустити", ru: "Пропустить" },
  "Keep practicing": { es: "Seguir practicando", uk: "Тренуватися далі", ru: "Тренироваться дальше" },
  "Your answer": { es: "Tu respuesta", uk: "Твоя відповідь", ru: "Твой ответ" },
  "Your answer, rounded": { es: "Tu respuesta, redondeada", uk: "Твоя відповідь, округлена", ru: "Твой ответ, округлённый" },
  "Answer choices": { es: "Opciones de respuesta", uk: "Варіанти відповіді", ru: "Варианты ответа" },
  "Key idea:": { es: "Idea clave:", uk: "Головна ідея:", ru: "Главная идея:" },
  "Visualize it": { es: "Visualízalo", uk: "Уяви це", ru: "Представь это" },
  "after your first try": { es: "después de tu primer intento", uk: "після першої спроби", ru: "после первой попытки" },
  Hide: { es: "Ocultar", uk: "Сховати", ru: "Скрыть" },
  "Drawn to scale.": { es: "Dibujado a escala.", uk: "Намальовано в масштабі.", ru: "Нарисовано в масштабе." },
  "? marks what you are finding.": { es: "? marca lo que buscas.", uk: "? позначає те, що ти шукаєш.", ru: "? отмечает то, что ты ищешь." },
  "Daily goal met": { es: "Meta diaria cumplida", uk: "Ціль на день виконано", ru: "Цель на день выполнена" },
  "{right}/{goal} today": { es: "{right}/{goal} hoy", uk: "{right}/{goal} сьогодні", ru: "{right}/{goal} сегодня" },
  "{n} in a row": { es: "{n} seguidas", uk: "{n} поспіль", ru: "{n} подряд" },
  "Loading your problems...": { es: "Cargando tus problemas...", uk: "Завантажуємо задачі...", ru: "Загружаем задачи..." },
  "Show the problem now": { es: "Mostrar el problema ya", uk: "Показати задачу зараз", ru: "Показать задачу сейчас" },
  "Read the problem aloud": { es: "Leer el problema en voz alta", uk: "Прочитати задачу вголос", ru: "Прочитать задачу вслух" },
  "Read the hint aloud": { es: "Leer la pista en voz alta", uk: "Прочитати підказку вголос", ru: "Прочитать подсказку вслух" },
  "Stop reading aloud": { es: "Dejar de leer", uk: "Зупинити читання", ru: "Остановить чтение" },
  "Stuck? Talk it through with Archie.": {
    es: "¿Atascado? Háblalo con Archie.",
    uk: "Застряг? Обговори це з Archie.",
    ru: "Застрял? Обсуди это с Archie.",
  },
  "Archie, your AI study buddy, can see this problem and coaches you one step at a time.": {
    es: "Archie, tu compañero de estudio con IA, ve este problema y te guía paso a paso.",
    uk: "Archie, твій ШІ-помічник у навчанні, бачить цю задачу і веде тебе крок за кроком.",
    ru: "Archie, твой ИИ-помощник в учёбе, видит эту задачу и ведёт тебя шаг за шагом.",
  },
  "Ask Archie": { es: "Preguntar a Archie", uk: "Запитати Archie", ru: "Спросить Archie" },
  Later: { es: "Más tarde", uk: "Пізніше", ru: "Позже" },
  "Something off with this problem? Tell us": {
    es: "¿Algo raro en este problema? Avísanos",
    uk: "Щось не так із задачею? Напиши нам",
    ru: "Что-то не так с задачей? Напиши нам",
  },
  "this step is right": { es: "este paso está bien", uk: "цей крок правильний", ru: "этот шаг верный" },
  "the mistake is here": { es: "el error está aquí", uk: "помилка тут", ru: "ошибка здесь" },
  "Show in English": { es: "Ver en inglés", uk: "Показати англійською", ru: "Показать на английском" },
  "Show translation": { es: "Ver traducción", uk: "Показати переклад", ru: "Показать перевод" },
  "Translating...": { es: "Traduciendo...", uk: "Перекладаємо...", ru: "Переводим..." },
  "Translation unavailable right now, showing English.": {
    es: "La traducción no está disponible ahora, se muestra en inglés.",
    uk: "Переклад зараз недоступний, показуємо англійською.",
    ru: "Перевод сейчас недоступен, показываем на английском.",
  },

  // Answer feedback (AnswerFeedback.tsx)
  "Correct. Good job!": { es: "Correcto. ¡Buen trabajo!", uk: "Правильно. Молодець!", ru: "Верно. Молодец!" },
  "That's right. Good job!": { es: "Así es. ¡Buen trabajo!", uk: "Саме так. Молодець!", ru: "Именно так. Молодец!" },
  "Right answer. Good job!": { es: "Respuesta correcta. ¡Buen trabajo!", uk: "Правильна відповідь. Молодець!", ru: "Правильный ответ. Молодец!" },
  "Exactly right. Good job!": { es: "Exacto. ¡Buen trabajo!", uk: "Точно. Молодець!", ru: "Точно. Молодец!" },
  "Correct. Nicely worked, good job!": {
    es: "Correcto. ¡Bien resuelto, buen trabajo!",
    uk: "Правильно. Гарно розв'язано, молодець!",
    ru: "Верно. Хорошо решено, молодец!",
  },
  "Take another look and try again.": { es: "Míralo otra vez e inténtalo de nuevo.", uk: "Подивись ще раз і спробуй знову.", ru: "Посмотри ещё раз и попробуй снова." },
  "Check your steps and try again.": { es: "Revisa tus pasos e inténtalo de nuevo.", uk: "Перевір свої кроки і спробуй знову.", ru: "Проверь свои шаги и попробуй снова." },
  "Try it once more.": { es: "Inténtalo una vez más.", uk: "Спробуй ще раз.", ru: "Попробуй ещё раз." },
  "Check the math and give it another go.": { es: "Revisa las cuentas y vuelve a intentarlo.", uk: "Перевір обчислення і спробуй ще.", ru: "Проверь вычисления и попробуй ещё." },
  "Look back at the key idea, then try again.": {
    es: "Vuelve a la idea clave y luego inténtalo otra vez.",
    uk: "Поглянь на головну ідею, а тоді спробуй знову.",
    ru: "Вернись к главной идее, потом попробуй снова.",
  },

  // Lesson page (LearnContent.tsx) and the header's sign-in buttons
  Watch: { es: "Mira", uk: "Дивись", ru: "Смотри" },
  Practice: { es: "Practica", uk: "Практика", ru: "Практика" },
  "See it done": { es: "Ejemplos resueltos", uk: "Розв'язані приклади", ru: "Решённые примеры" },
  "What you'll learn": { es: "Lo que aprenderás", uk: "Чого ти навчишся", ru: "Чему ты научишься" },
  "Need a hand?": { es: "¿Necesitas ayuda?", uk: "Потрібна допомога?", ru: "Нужна помощь?" },
  Show: { es: "Mostrar", uk: "Показати", ru: "Показать" },
  "Stuck?": { es: "¿Atascado?", uk: "Застряг?", ru: "Застрял?" },
  "is right below.": { es: "justo abajo.", uk: "трохи нижче.", ru: "чуть ниже." },
  "Get {n} right on the first try to finish this skill. A miss never takes one away.": {
    es: "Acierta {n} al primer intento para terminar esta habilidad. Un error nunca te quita ninguno.",
    uk: "Розв'яжи {n} з першої спроби, щоб завершити цю тему. Помилка ніколи не забирає зароблене.",
    ru: "Реши {n} с первой попытки, чтобы закончить эту тему. Ошибка никогда не отнимает заработанное.",
  },
  "right · {n} to go": { es: "bien · faltan {n}", uk: "правильно · лишилось {n}", ru: "верно · осталось {n}" },
  "Set in popular interests until you pick your own.": {
    es: "Ambientados en temas populares hasta que elijas los tuyos.",
    uk: "На популярні теми, поки ти не обереш свої.",
    ru: "На популярные темы, пока ты не выберешь свои.",
  },
  "Pick yours": { es: "Elige los tuyos", uk: "Обрати свої", ru: "Выбрать свои" },
  "Your interests:": { es: "Tus intereses:", uk: "Твої інтереси:", ru: "Твои интересы:" },
  Change: { es: "Cambiar", uk: "Змінити", ru: "Изменить" },
  "Sign in": { es: "Iniciar sesión", uk: "Увійти", ru: "Войти" },
  "Create account": { es: "Crear cuenta", uk: "Створити акаунт", ru: "Создать аккаунт" },
  "Sign out": { es: "Cerrar sesión", uk: "Вийти", ru: "Выйти" },

  // Worked steps (SlipSteps.tsx) and the keyboard line
  "Where it went off track": { es: "Dónde se desvió", uk: "Де пішло не так", ru: "Где пошло не так" },
  "Check your work line by line": { es: "Revisa tu trabajo línea por línea", uk: "Перевір розв'язок рядок за рядком", ru: "Проверь решение строка за строкой" },
  "Your slip": { es: "Tu error", uk: "Твоя помилка", ru: "Твоя ошибка" },
  "Steps left: {n}.": { es: "Pasos restantes: {n}.", uk: "Ще кроків: {n}.", ru: "Ещё шагов: {n}." },
  "Fix this one and finish it yourself.": {
    es: "Corrige este y termina tú.",
    uk: "Виправ цей і доведи до кінця сам.",
    ru: "Исправь этот и доведи до конца сам.",
  },
  "Show the next step": { es: "Ver el siguiente paso", uk: "Показати наступний крок", ru: "Показать следующий шаг" },
  "Press Enter to check": { es: "Pulsa Enter para comprobar", uk: "Натисни Enter, щоб перевірити", ru: "Нажми Enter, чтобы проверить" },
  "Press Enter to continue": { es: "Pulsa Enter para continuar", uk: "Натисни Enter, щоб продовжити", ru: "Нажми Enter, чтобы продолжить" },

  // Worked answer, help card, lesson footer, rules
  "Here is how it goes": { es: "Así se resuelve", uk: "Ось як це розв'язати", ru: "Вот как это решить" },
  "The answer:": { es: "La respuesta:", uk: "Відповідь:", ru: "Ответ:" },
  "You put": { es: "Pusiste", uk: "Ти написав", ru: "Ты написал" },
  "The next first try counts toward the {n}.": {
    es: "El próximo primer intento cuenta para los {n}.",
    uk: "Наступна перша спроба зараховується до {n}.",
    ru: "Следующая первая попытка засчитывается в {n}.",
  },
  "Try it again for practice, or skip it. Your next first try counts toward the {n}.": {
    es: "Inténtalo otra vez para practicar, o sáltalo. Tu próximo primer intento cuenta para los {n}.",
    uk: "Спробуй ще раз для практики або пропусти. Наступна перша спроба зараховується до {n}.",
    ru: "Попробуй ещё раз для практики или пропусти. Следующая первая попытка засчитывается в {n}.",
  },
  "Stuck? Ask your teacher.": { es: "¿Atascado? Pregúntale a tu maestro.", uk: "Застряг? Запитай учителя.", ru: "Застрял? Спроси учителя." },
  "Show them this problem. Archie can give you a hint on the first step, and your notebook keeps your work in one place.": {
    es: "Muéstrale este problema. Archie puede darte una pista para el primer paso, y tu cuaderno guarda tu trabajo en un solo lugar.",
    uk: "Покажи цю задачу. Archie може підказати перший крок, а твій зошит зберігає всю роботу в одному місці.",
    ru: "Покажи эту задачу. Archie может подсказать первый шаг, а твоя тетрадь хранит всю работу в одном месте.",
  },
  "Stuck? Get help from a real tutor.": { es: "¿Atascado? Pide ayuda a un tutor real.", uk: "Застряг? Отримай допомогу від справжнього репетитора.", ru: "Застрял? Получи помощь от настоящего репетитора." },
  "Message any tutor. They can start a video call with a shared whiteboard, your notebook, and a calculator, right here on AlgeBridge.": {
    es: "Escríbele a cualquier tutor. Puede iniciar una videollamada con una pizarra compartida, tu cuaderno y una calculadora, aquí mismo en AlgeBridge.",
    uk: "Напиши будь-якому репетитору. Він може почати відеодзвінок зі спільною дошкою, твоїм зошитом і калькулятором прямо тут, на AlgeBridge.",
    ru: "Напиши любому репетитору. Он может начать видеозвонок с общей доской, твоей тетрадью и калькулятором прямо здесь, на AlgeBridge.",
  },
  "My notebook": { es: "Mi cuaderno", uk: "Мій зошит", ru: "Моя тетрадь" },
  Previous: { es: "Anterior", uk: "Назад", ru: "Назад" },
  "Next skill": { es: "Siguiente habilidad", uk: "Наступна тема", ru: "Следующая тема" },
  "Rules to remember": { es: "Reglas para recordar", uk: "Правила, які варто пам'ятати", ru: "Правила, которые стоит помнить" },
};

export function translateString(lang: Lang, english: string, vars?: Record<string, string | number>): string {
  const out = lang === "en" ? english : (STRINGS[english]?.[lang as keyof Row] ?? BY_LANG[lang]?.[english] ?? english);
  if (!vars) return out;
  return out.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** For a test: every key, and which languages lack it. */
export function missingTranslations(): { key: string; missing: Lang[] }[] {
  const langs = LANGS.map((l) => l.id).filter((l) => l !== "en");
  return Object.keys(STRINGS)
    .map((key) => ({ key, missing: langs.filter((l) => !(STRINGS[key]?.[l as keyof Row] ?? BY_LANG[l]?.[key])) }))
    .filter((r) => r.missing.length > 0);
}

/** Every English key, for a test. */
export function stringKeys(): string[] {
  return Object.keys(STRINGS);
}
