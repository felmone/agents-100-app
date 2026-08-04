import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";

/* ── DANE KURSU (wstrzykiwane) ────────────────────────────────────── */
const COURSE = [{"num": 0, "title": "Start: środowisko i pierwsze wywołania LLM", "from": 1, "to": 8, "desc": "Zanim napiszesz pierwszego agenta — porządne środowisko i zrozumienie, co LangChain w ogóle opakowuje.", "lessons": [{"id": 1, "title": "Środowisko pracy", "task": "Zainstaluj Pythona 3.12+ i menedżer pakietów `uv`, załóż folder projektu `agenci-kurs` i wirtualne środowisko.", "done": "`python --version` działa wewnątrz aktywowanego środowiska."}, {"id": 2, "title": "Klucz API i sekrety", "task": "Załóż konto u wybranego providera (Anthropic lub OpenAI), wygeneruj klucz, zapisz go w pliku `.env` i wczytaj przez `python-dotenv`. Dodaj `.env` do `.gitignore`.", "done": "klucz nie występuje nigdzie w kodzie, a skrypt go poprawnie wczytuje."}, {"id": 3, "title": "Pierwsze wywołanie LLM (bez LangChain)", "task": "Wywołaj model przez oficjalne SDK providera: zrozum pola `model`, `messages`, `max_tokens`.", "done": "odpowiedź modelu wypisana w terminalu."}, {"id": 4, "title": "Tokeny i koszty", "task": "Sprawdź, ile tokenów miało Twoje wywołanie z L3, przelicz koszt według cennika i ustaw miesięczny limit wydatków na koncie.", "done": "wiesz co do grosza, ile kosztowała L3."}, {"id": 5, "title": "Siła system promptu", "task": "Zadaj to samo pytanie z trzema różnymi system promptami (ekspert / tłumacz dla dziecka / zwięzły asystent).", "done": "notatka 3 zdania — jak system prompt zmienia zachowanie modelu."}, {"id": 6, "title": "Instalacja LangChain 1.x", "task": "`uv add langchain langchain-anthropic` (lub `langchain-openai`). Sprawdź zainstalowane wersje.", "done": "`from langchain.agents import create_agent` przechodzi bez błędu."}, {"id": 7, "title": "Pierwszy model w LangChain", "task": "Użyj `init_chat_model` i wywołaj `.invoke()` z prostym pytaniem. Obejrzyj, co siedzi w zwróconym obiekcie `AIMessage`.", "done": "wypisana odpowiedź + metadane użycia tokenów."}, {"id": 8, "title": "LangSmith: podgląd pod maskę", "task": "Załóż darmowe konto LangSmith, ustaw zmienne środowiskowe i uruchom ponownie L7.", "done": "widzisz trace swojego wywołania w dashboardzie."}]}, {"num": 1, "title": "Klocki LangChain", "from": 9, "to": 20, "desc": "Wiadomości, szablony, structured output i narzędzia — wszystko, z czego potem składa się agent.", "lessons": [{"id": 9, "title": "Typy wiadomości", "task": "Zbuduj rozmowę jako listę `SystemMessage` / `HumanMessage` / `AIMessage` i wyślij ją do modelu.", "done": "model odpowiada z uwzględnieniem kontekstu wcześniejszych wiadomości."}, {"id": 10, "title": "Chatbot w terminalu", "task": "Pętla `while`: dopisuj kolejne tury do listy wiadomości.", "done": "bot pamięta Twoje imię podane dwie tury wcześniej."}, {"id": 11, "title": "Streaming", "task": "Zamień `.invoke()` na `.stream()` i wypisuj odpowiedź kawałek po kawałku.", "done": "tekst „płynie\" w terminalu zamiast pojawiać się naraz."}, {"id": 12, "title": "Parametry modelu", "task": "Porównaj `temperature=0` vs `temperature=1` na zadaniu kreatywnym i faktograficznym.", "done": "notatka — kiedy które ustawienie."}, {"id": 13, "title": "Szablony promptów", "task": "`ChatPromptTemplate` ze zmiennymi `{temat}` i `{styl}`; wygeneruj 3 różne wyniki z jednego szablonu.", "done": "działający szablon wielokrotnego użytku."}, {"id": 14, "title": "Łączenie w łańcuch", "task": "Operator `|`: `prompt | model | parser`.", "done": "`chain.invoke({...})` zwraca gotowy string."}, {"id": 15, "title": "Structured output", "task": "Zdefiniuj model Pydantic (np. `Kontakt`: imię, mail, temat) i użyj `.with_structured_output()`, żeby wyciągnąć dane z luźnego tekstu.", "done": "dostajesz obiekt Pydantic, nie string do parsowania."}, {"id": 16, "title": "Pierwsze narzędzie", "task": "Dekorator `@tool` na własnej funkcji (np. licznik znaków albo sprawdzanie NIP-u). Obejrzyj wygenerowany schemat (`.name`, `.description`, `.args`).", "done": "`tool.invoke(...)` działa i rozumiesz, skąd model „wie\", co narzędzie robi."}, {"id": 17, "title": "Model wybiera narzędzie", "task": "`model.bind_tools([...])` — zadaj pytanie wymagające narzędzia i obejrzyj `tool_calls` w odpowiedzi.", "done": "widzisz nazwę narzędzia i argumenty, które model chce przekazać."}, {"id": 18, "title": "Ręczna pętla tool calling", "task": "Wykonaj `tool_call` sam, odeślij wynik jako `ToolMessage` i odbierz finalną odpowiedź. To dokładnie to, co `create_agent` zautomatyzuje.", "done": "pełny cykl pytanie → wywołanie narzędzia → odpowiedź końcowa."}, {"id": 19, "title": "Batch i async", "task": "Przetwórz 5 promptów przez `.batch()` i porównaj czas z pętlą sekwencyjną.", "done": "pomiar czasu przed/po."}, {"id": 20, "title": "Multimodalność", "task": "Wyślij do modelu obrazek (np. zrzut ekranu) razem z pytaniem.", "done": "sensowny opis zawartości obrazka."}]}, {"num": 2, "title": "Pierwszy agent", "from": 21, "to": 30, "desc": "`create_agent` — standardowy sposób budowania agentów w LangChain 1.x: pętla, pamięć, middleware.", "lessons": [{"id": 21, "title": "Pierwszy agent", "task": "`create_agent(model, tools=[...])` z jednym narzędziem (mock pogody). Zadaj pytanie wymagające narzędzia.", "done": "agent sam wywołuje narzędzie i odpowiada jego wynikiem."}, {"id": 22, "title": "Anatomia pętli agenta", "task": "Prześledź w LangSmith kroki: model → decyzja o narzędziu → wynik → model → odpowiedź.", "done": "opiszesz własnymi słowami, czym jest pętla ReAct."}, {"id": 23, "title": "Wiele narzędzi", "task": "Daj agentowi 3 narzędzia i zadawaj pytania wymagające wyboru oraz łączenia kilku naraz.", "done": "agent za każdym razem sięga po właściwe narzędzie."}, {"id": 24, "title": "Osobowość i zasady", "task": "Nadaj agentowi system prompt: rola, styl, twarde ograniczenia.", "done": "agent odmawia zadań spoza swojej roli."}, {"id": 25, "title": "Pamięć krótkoterminowa", "task": "Podłącz checkpointer (`InMemorySaver`) i rozmawiaj z agentem po `thread_id`.", "done": "agent pamięta poprzednią turę, a inne `thread_id` to czysta, osobna rozmowa."}, {"id": 26, "title": "Streaming agenta", "task": "Streamuj kroki i tokeny agenta (tryby streamowania).", "done": "widzisz na żywo, co agent właśnie robi."}, {"id": 27, "title": "Ustrukturyzowana odpowiedź agenta", "task": "Wymuś, by finalna odpowiedź agenta miała zadany schemat (response format).", "done": "wynik przychodzi jako obiekt, gotowy do użycia w kodzie."}, {"id": 28, "title": "Błędy narzędzi", "task": "Zrób narzędzie, które czasem rzuca wyjątek. Zobacz, jak agent reaguje, i popraw obsługę (komunikat błędu jako wynik zamiast crashu).", "done": "agent radzi sobie z błędem i próbuje inaczej."}, {"id": 29, "title": "Middleware: pierwsze podejście", "task": "Podłącz gotowy `SummarizationMiddleware`, żeby długa rozmowa nie rozsadziła kontekstu.", "done": "rozumiesz, w które miejsca pętli agenta wpina się middleware."}, {"id": 30, "title": "MINI-PROJEKT: Asystent researchera", "task": "Agent z 3 narzędziami (notatki, kalkulator, mock wyszukiwarki), pamięcią i streamingiem, działający jako czat w terminalu.", "done": "pełny scenariusz end-to-end bez Twojej ingerencji w kod."}]}, {"num": 3, "title": "Narzędzia w praktyce", "from": 31, "to": 40, "desc": "Prawdziwe zdolności: internet, pliki, bazy danych, MCP i kontrola człowieka nad ryzykownymi akcjami.", "lessons": [{"id": 31, "title": "Prawdziwy web search", "task": "Podłącz Tavily (darmowy tier) jako narzędzie.", "done": "agent poprawnie odpowiada na pytanie o dzisiejsze wydarzenie."}, {"id": 32, "title": "Narzędzia plikowe", "task": "`read_file` / `write_file` / `list_dir` ograniczone do katalogu roboczego.", "done": "agent tworzy i uzupełnia plik notatek na dysku."}, {"id": 33, "title": "Zewnętrzne API", "task": "Narzędzie wołające publiczne API przez `requests` (np. kursy walut NBP).", "done": "agent podaje aktualny kurs euro."}, {"id": 34, "title": "Wykonywanie kodu", "task": "Narzędzie-REPL uruchamiające Pythona — i rozmowa o tym, dlaczego to najniebezpieczniejsze narzędzie w arsenale.", "done": "agent liczy coś, czego LLM sam nie policzy (np. dokładna statystyka z listy liczb)."}, {"id": 35, "title": "Agent SQL", "task": "Baza SQLite z przykładowymi danymi + narzędzia do zapytań.", "done": "poprawna odpowiedź na pytanie wymagające JOIN-a lub agregacji."}, {"id": 36, "title": "Human-in-the-loop", "task": "`HumanInTheLoopMiddleware`: ryzykowne narzędzia (zapis, wysyłka) wymagają Twojego zatwierdzenia przed wykonaniem.", "done": "agent zatrzymuje się i pyta o zgodę, a Ty możesz zatwierdzić lub odrzucić."}, {"id": 37, "title": "MCP, część 1", "task": "Czym jest Model Context Protocol; podłącz gotowy serwer MCP przez `langchain-mcp-adapters`.", "done": "narzędzia z serwera MCP widoczne i używane przez agenta."}, {"id": 38, "title": "MCP, część 2", "task": "Dołóż drugi serwer (np. filesystem) i zadaj zadanie wymagające narzędzi z obu.", "done": "agent łączy narzędzia z dwóch serwerów w jednym zadaniu."}, {"id": 39, "title": "Projektowanie dobrych narzędzi", "task": "Nazwy, opisy, walidacja argumentów: weź narzędzie, z którym agent się myli, i popraw sam opis.", "done": "porównanie przed/po na tym samym zestawie 5 pytań."}, {"id": 40, "title": "MINI-PROJEKT: Agent operacyjny", "task": "Search + pliki + jedno zewnętrzne API, z zatwierdzaniem zapisów przez człowieka.", "done": "scenariusz „zbadaj temat X i zapisz raport\" przechodzi od początku do końca."}]}, {"num": 4, "title": "RAG — agent na Twoich danych", "from": 41, "to": 54, "desc": "Model nie zna Twoich dokumentów. Po tym module agent będzie odpowiadał na ich podstawie — z podaniem źródła.", "lessons": [{"id": 41, "title": "Po co RAG", "task": "Wklej fragment własnego dokumentu do promptu i zobacz różnicę w odpowiedziach; policz, ile tokenów zjadłby cały dokument.", "done": "umiesz wyjaśnić, czemu „wklej wszystko do promptu\" nie skaluje się."}, {"id": 42, "title": "Wczytywanie dokumentów", "task": "Document loaders: wczytaj PDF i stronę WWW do obiektów `Document`.", "done": "lista dokumentów z treścią i metadanymi."}, {"id": 43, "title": "Chunking", "task": "`RecursiveCharacterTextSplitter`: potnij dokument, poeksperymentuj z `chunk_size` i `chunk_overlap`.", "done": "potrafisz uzasadnić wybrany rozmiar chunka."}, {"id": 44, "title": "Embeddingi", "task": "Zamień kilka zdań na wektory i policz podobieństwo par.", "done": "zdania o podobnym znaczeniu mają wyższy wynik niż niepowiązane."}, {"id": 45, "title": "Baza wektorowa", "task": "Postaw lokalnie Chroma i zaindeksuj chunki z L43.", "done": "`similarity_search` zwraca trafne fragmenty na testowe pytanie."}, {"id": 46, "title": "Pierwszy łańcuch RAG", "task": "Pytanie → wyszukanie kontekstu → odpowiedź modelu na bazie kontekstu.", "done": "poprawna odpowiedź na pytanie o treść Twojego dokumentu."}, {"id": 47, "title": "Cytowanie źródeł", "task": "Dołącz do odpowiedzi informację, z którego pliku i miejsca pochodzi wiedza (metadane chunków).", "done": "każda odpowiedź kończy się listą źródeł."}, {"id": 48, "title": "Agentic RAG", "task": "Opakuj wyszukiwanie w `@tool` i daj agentowi — niech sam decyduje, kiedy szukać w bazie.", "done": "pytanie ogólne = odpowiedź bez wyszukiwania, pytanie o dokument = z wyszukiwaniem."}, {"id": 49, "title": "Filtrowanie po metadanych", "task": "Zaindeksuj dwa różne zbiory (np. dokumentacja + faktury) i filtruj wyszukiwanie po metadanych.", "done": "agent szuka tylko we właściwym zbiorze."}, {"id": 50, "title": "Lepsze zapytania", "task": "Query rewriting / multi-query: przeformułuj pytanie użytkownika przed wyszukaniem.", "done": "wyraźnie lepsze wyniki na pytaniu, które wcześniej zawodziło."}, {"id": 51, "title": "Ewaluacja RAG", "task": "Zestaw 10 pytań z oczekiwanymi odpowiedziami; oceń trafność (choćby LLM-em jako sędzią).", "done": "tabelka z wynikiem bazowym, do którego będziesz porównywać zmiany."}, {"id": 52, "title": "Większe zbiory i aktualizacje", "task": "Zaindeksuj cały folder dokumentów; dodaj nowy plik bez przebudowy całego indeksu.", "done": "nowy dokument znajdowalny w wyszukiwaniu."}, {"id": 53, "title": "Konwersacyjny RAG", "task": "Historia rozmowy + pytania doprecyzowujące („a co z rozdziałem 2?\").", "done": "follow-up rozumiany w kontekście poprzednich pytań."}, {"id": 54, "title": "MINI-PROJEKT: Agent od Twojej wiedzy", "task": "RAG na Twoich prawdziwych materiałach (dokumentacja projektów, notatki, oferty), z pamięcią rozmowy i cytowaniem źródeł.", "done": "5/5 poprawnych odpowiedzi na przygotowany przez Ciebie test."}]}, {"num": 5, "title": "LangGraph — agenci od podstaw", "from": 55, "to": 68, "desc": "`create_agent` działa na LangGraph pod maską. Tu schodzisz poziom niżej i budujesz dowolne przepływy: stan, rozgałęzienia, pętle, pauzy na człowieka.", "lessons": [{"id": 55, "title": "Po co graf", "task": "Wypisz ograniczenia gotowego agenta z Modułu 2; poznaj pojęcia node / edge / state. Narysuj (Mermaid lub kartka) graf swojego agenta z L30.", "done": "czytelny diagram."}, {"id": 56, "title": "Pierwszy StateGraph", "task": "Dwa nody przekształcające stan: START → A → B → END.", "done": "graf działa i rozumiesz, jak stan przepływa między nodami."}, {"id": 57, "title": "Stan i reducery", "task": "Własny stan z dwoma polami + `add_messages` — dlaczego lista wiadomości „się dokleja\", a nie nadpisuje.", "done": "umiesz wyjaśnić różnicę nadpisanie vs reducer."}, {"id": 58, "title": "Rozgałęzienia", "task": "Conditional edge: funkcja decydująca, którą ścieżką pójść dalej.", "done": "graf z działającym if/else."}, {"id": 59, "title": "Pętle", "task": "Cykl w grafie z warunkiem wyjścia (np. licznik prób) i `recursion_limit` jako bezpiecznik.", "done": "pętla kończy się kontrolowanie, nigdy w nieskończoność."}, {"id": 60, "title": "LLM jako router", "task": "Node z modelem klasyfikującym zapytanie i kierującym je do jednej z trzech ścieżek.", "done": "3 typy zapytań trafiają do 3 różnych ścieżek."}, {"id": 61, "title": "Agent ReAct od zera", "task": "Node modelu + node narzędzi + krawędź warunkowa = własna implementacja tego, co robi `create_agent`.", "done": "Twój graf zachowuje się jak agent z Modułu 2."}, {"id": 62, "title": "Trwałość stanu", "task": "Checkpointer na SQLite: stan przeżywa restart programu.", "done": "zamykasz skrypt, odpalasz ponownie i kontynuujesz tę samą rozmowę."}, {"id": 63, "title": "Pauza na człowieka", "task": "`interrupt`: graf zatrzymuje się, czeka na Twoją decyzję i wznawia przez `Command`.", "done": "działający flow zatwierdzania w środku grafu."}, {"id": 64, "title": "Time travel", "task": "Cofnij graf do wcześniejszego checkpointu i poprowadź historię inną ścieżką.", "done": "dwie alternatywne wersje tej samej rozmowy."}, {"id": 65, "title": "Streaming grafu", "task": "Tryby `values` / `updates` / `messages` — pokazuj postęp wykonania na żywo.", "done": "log kroków grafu w czasie rzeczywistym."}, {"id": 66, "title": "Subgrafy", "task": "Wydziel podproces do osobnego grafu i wywołaj go z grafu-rodzica.", "done": "działający graf w grafie."}, {"id": 67, "title": "Pamięć długoterminowa", "task": "Store: zapisuj fakty o użytkowniku dostępne między różnymi wątkami rozmów.", "done": "nowy `thread_id`, a agent wciąż zna Twoje imię."}, {"id": 68, "title": "MINI-PROJEKT: Pipeline treści", "task": "Graf: research → szkic → krytyka → poprawki (pętla) → wersja finalna.", "done": "tekst przechodzi co najmniej jedną rundę poprawek zanim graf uzna go za gotowy."}]}, {"num": 6, "title": "Systemy multi-agentowe", "from": 69, "to": 77, "desc": "Jeden agent z 30 narzędziami gubi się. Zespół specjalistów — nie.", "lessons": [{"id": 69, "title": "Kiedy wielu agentów", "task": "Wzorce: supervisor, swarm, hierarchia. Zaprojektuj na papierze zespół dla wybranego przez siebie problemu.", "done": "opis ról i przepływu informacji."}, {"id": 70, "title": "Agent jako narzędzie", "task": "Agent-specjalista opakowany w narzędzie i wywoływany przez agenta-generalistę.", "done": "delegacja zadania działa end-to-end."}, {"id": 71, "title": "Supervisor", "task": "Nadzorca rozdzielający pracę między dwóch specjalistów i składający wyniki.", "done": "supervisor za każdym razem wybiera właściwego specjalistę."}, {"id": 72, "title": "Handoffs", "task": "Przekazywanie sterowania między agentami (`Command`, `goto`).", "done": "rozmowa płynnie przechodzi od agenta A do agenta B."}, {"id": 73, "title": "Stan wspólny vs prywatny", "task": "Co widzą wszyscy agenci, a co tylko jeden; izolacja kontekstów.", "done": "agenci nie mieszają sobie nawzajem historii."}, {"id": 74, "title": "Pętla jakości", "task": "Wykonawca + krytyk: iteracja aż krytyk zaakceptuje wynik (z limitem rund).", "done": "co najmniej jedno odrzucenie i poprawka w przebiegu."}, {"id": 75, "title": "Równoległość", "task": "`Send`: rozdziel pracę na N równoległych wykonawców i scal wyniki (map-reduce).", "done": "zadanie kończy się szybciej niż sekwencyjnie."}, {"id": 76, "title": "Kontrola kosztów zespołu", "task": "Limity kroków, budżet tokenów, `recursion_limit`, tanie modele dla podrzędnych ról.", "done": "zespół zatrzymuje się na limicie zamiast palić budżet."}, {"id": 77, "title": "MINI-PROJEKT: Redakcja", "task": "Supervisor + researcher + pisarz + krytyk produkują raport na zadany temat.", "done": "gotowy raport + pełny trace zespołu w LangSmith."}]}, {"num": 7, "title": "Produkcja", "from": 78, "to": 87, "desc": "Agent w terminalu to zabawka. Tu robisz z niego usługę.", "lessons": [{"id": 78, "title": "Struktura projektu", "task": "Porządek: moduły, konfiguracja, sekrety, README.", "done": "repo gotowe do rozwijania, nie jeden plik na 800 linii."}, {"id": 79, "title": "Agent za API", "task": "FastAPI: endpoint `/chat` wołający agenta.", "done": "`curl` zwraca odpowiedź agenta."}, {"id": 80, "title": "Streaming do przeglądarki", "task": "SSE + minimalny frontend HTML.", "done": "odpowiedź agenta płynie na żywo w przeglądarce."}, {"id": 81, "title": "Sesje użytkowników", "task": "`thread_id` per użytkownik + checkpointer w bazie.", "done": "dwóch użytkowników prowadzi dwie niezależne rozmowy."}, {"id": 82, "title": "Ewaluacje", "task": "Zestaw testowy w LangSmith uruchamiany po każdej zmianie promptu czy narzędzi.", "done": "wynik bazowy (baseline), do którego porównujesz kolejne wersje."}, {"id": 83, "title": "Guardrails i prompt injection", "task": "Spróbuj złamać własnego agenta (wstrzyknięte instrukcje w danych), potem się zabezpiecz.", "done": "ataki z Twojej listy przestają działać."}, {"id": 84, "title": "Optymalizacja kosztów", "task": "Tani model do routingu i podzadań, drogi do finału; cache powtarzalnych wywołań.", "done": "ten sam scenariusz wyraźnie taniej."}, {"id": 85, "title": "Retry i fallbacki", "task": "Co gdy API providera padnie: ponawianie i awaryjne przełączenie na inny model.", "done": "symulowany błąd obsłużony bez wywrotki usługi."}, {"id": 86, "title": "Docker", "task": "Konteneryzacja usługi agenta.", "done": "`docker run` stawia działającą usługę lokalnie."}, {"id": 87, "title": "Deploy", "task": "Wystaw agenta na świat (VPS / Railway / LangGraph Platform — jedno do wyboru).", "done": "publiczny endpoint odpowiada."}]}, {"num": 8, "title": "Capstone: autonomiczny agent kodujący", "from": 88, "to": 100, "desc": "Finał: agent, który dostaje specyfikację, sam rozbija ją na zadania, wykonuje je, weryfikuje własną pracę, raportuje — i kręci się dalej, aż spec jest spełniony.", "lessons": [{"id": 88, "title": "Architektura", "task": "Rozpisz pętlę: spec → plan → zadania → wykonanie → weryfikacja → raport → (powrót).", "done": "diagram + definicja stanu projektu."}, {"id": 89, "title": "Stan projektu", "task": "Schemat stanu: spec, lista zadań ze statusami, logi, wyniki weryfikacji.", "done": "stan poprawnie przepływa przez szkielet grafu."}, {"id": 90, "title": "Planner", "task": "Node rozbijający spec na listę konkretnych zadań (structured output).", "done": "sensowny, wykonalny plan dla prostego speca."}, {"id": 91, "title": "Narzędzia plikowe kodera", "task": "Read / write / edit ograniczone twardo do katalogu roboczego (sandbox).", "done": "próba wyjścia poza katalog kończy się odmową narzędzia."}, {"id": 92, "title": "Narzędzie terminala", "task": "Uruchamianie komend (pytest, instalacja pakietów) z timeoutem i białą listą dozwolonych poleceń.", "done": "agent samodzielnie odpala testy."}, {"id": 93, "title": "Executor", "task": "Node biorący następne zadanie z listy i implementujący je narzędziami.", "done": "jedno zadanie → działający kod na dysku."}, {"id": 94, "title": "Verifier", "task": "Node uruchamiający testy i lint, oceniający wynik zadania.", "done": "fail cofa zadanie do wykonawcy, pass przepuszcza dalej."}, {"id": 95, "title": "Pętla do skutku", "task": "Routing planner / executor / verifier z limitem iteracji i eskalacją do człowieka, gdy agent utknie.", "done": "agent samodzielnie domyka prosty projekt od speca do „zielonych\" testów."}, {"id": 96, "title": "Samonaprawianie", "task": "Verifier przekazuje pełny traceback do executora; agent czyta błąd i poprawia kod.", "done": "celowo zepsuty test naprawiony bez Twojej pomocy."}, {"id": 97, "title": "Raportowanie", "task": "Node raportu: co zrobione, co się nie udało, następne kroki — `REPORT.md` po każdej rundzie.", "done": "raport, który rozumiesz bez zaglądania w logi."}, {"id": 98, "title": "Git", "task": "Branch na start, commit po każdym zaliczonym zadaniu.", "done": "historia commitów odzwierciedla plan zadań."}, {"id": 99, "title": "Test bojowy", "task": "Pełny przebieg na realnym, małym specu — np. jednym z Twoich pomysłów na mini-generator.", "done": "agent dowozi projekt od specyfikacji do działającego kodu z raportem końcowym."}, {"id": 100, "title": "Retrospektywa i wersja 2", "task": "Co dalej: pamięć długoterminowa agenta, kolejka projektów, praca w tle (cron), kontrola kosztów długich przebiegów.", "done": "spisany plan rozwoju v2 Twojego agenta."}]}];
const GUIDES = {"1": {"steps": [{"t": "Zainstaluj uv — jedno narzędzie do wszystkiego", "b": "**uv** to nowoczesny menedżer pakietów i wersji Pythona — zastępuje pip, venv i pyenv naraz, a do tego jest błyskawiczny. Instalujesz jednym poleceniem w terminalu:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "# Windows (PowerShell):"}, {"c": "powershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"", "x": "Pobiera oficjalny skrypt instalacyjny uv i od razu go uruchamia. Po instalacji zamknij i otwórz terminal na nowo."}, {"c": ""}, {"c": "# macOS / Linux:"}, {"c": "curl -LsSf https://astral.sh/uv/install.sh | sh", "x": "To samo, wersja dla macOS i Linuksa."}, {"c": ""}, {"c": "uv --version", "x": "Test: jeśli widzisz numer wersji, uv działa."}]}}, {"t": "Python 3.12 bez bólu", "b": "Nie musisz nic ściągać ze strony Pythona — uv sam pobierze właściwą wersję i będzie nią zarządzał:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "uv python install 3.12", "x": "uv pobiera Pythona 3.12 do swojego katalogu i użyje go w Twoich projektach — bez ruszania systemowego Pythona."}]}}, {"t": "Załóż folder projektu", "b": "Cały kurs będzie żył w jednym folderze `agenci-kurs`:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "mkdir agenci-kurs", "x": "Tworzy nowy folder."}, {"c": "cd agenci-kurs", "x": "Wchodzisz do środka — wszystkie polecenia kursu odpalasz stąd."}, {"c": "uv init --python 3.12", "x": "Tworzy `pyproject.toml` — metrykę projektu, w której uv zapisze Twoje zależności."}]}}, {"t": "Środowisko wirtualne", "b": "Wirtualne środowisko to prywatna szufladka na pakiety tego projektu — nic nie miesza się z resztą systemu.", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "uv venv", "x": "Tworzy folder `.venv` z czystym Pythonem 3.12 tylko dla tego projektu."}, {"c": ""}, {"c": "# Windows:"}, {"c": ".venv\\Scripts\\activate", "x": "Aktywacja — w terminalu pojawi się dopisek (agenci-kurs). Robisz to po każdym otwarciu terminala."}, {"c": "# macOS / Linux:"}, {"c": "source .venv/bin/activate", "x": "To samo na macOS/Linux."}]}}, {"t": "Warunek zwycięstwa", "b": "Sprawdź wersję — to jest dokładnie kryterium zaliczenia tego questu:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "python --version", "x": "Powinno wypisać Python 3.12.x. Jeśli tak — klikaj **Zalicz quest** i leć po XP!"}]}}]}, "2": {"steps": [{"t": "Załóż konto i doładuj kilka dolarów", "b": "Wejdź na **console.anthropic.com** (Claude) albo **platform.openai.com** — kurs działa z oboma, przykłady piszemy na Claude. W zakładce Billing doładuj ~5 $ — na cały rozdział wystarczy z dużym zapasem."}, {"t": "Wygeneruj klucz API", "b": "W konsoli: **Settings → API Keys → Create Key**. Klucz zobaczysz tylko raz — skopiuj go od razu.\n\nKlucz działa jak karta płatnicza do modelu: **nigdy** nie wklejaj go do kodu ani nie wysyłaj na GitHuba."}, {"t": "Plik .env — sejf na sekrety", "b": "W folderze projektu utwórz plik o nazwie `.env` (tak, z kropką na początku) i wklej jedną linijkę:", "code": {"lang": "bash", "file": ".env", "lines": [{"c": "ANTHROPIC_API_KEY=sk-ant-twoj-klucz-tutaj", "x": "Format: NAZWA=wartość, bez spacji wokół „=” i bez cudzysłowów. Ten plik zostaje wyłącznie na Twoim komputerze."}]}}, {"t": "Dopisz sekrety do .gitignore", "b": "Żeby git nigdy przypadkiem nie wysłał Twojego klucza do repozytorium, utwórz plik `.gitignore`:", "code": {"lang": "bash", "file": ".gitignore", "lines": [{"c": ".env", "x": "Git będzie ignorował plik z kluczem."}, {"c": ".venv/", "x": "Środowiska też nie commitujemy — każdy odtwarza je u siebie jedną komendą."}]}}, {"t": "Doinstaluj python-dotenv", "b": "Mała biblioteka, która wczytuje `.env` do Twojego programu:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "uv add python-dotenv", "x": "`uv add` instaluje pakiet i od razu dopisuje go do pyproject.toml."}]}}, {"t": "Test: czy Python widzi klucz", "b": "Utwórz plik `test_env.py` i uruchom go poleceniem `python test_env.py`:", "code": {"lang": "python", "file": "test_env.py", "lines": [{"c": "from dotenv import load_dotenv", "x": "Import funkcji, która czyta plik .env."}, {"c": "import os", "x": "Moduł os daje dostęp do zmiennych środowiskowych."}, {"c": ""}, {"c": "load_dotenv()", "x": "Wczytuje wszystkie wpisy z .env do środowiska programu."}, {"c": "klucz = os.getenv(\"ANTHROPIC_API_KEY\")", "x": "Pobiera wartość klucza — albo None, jeśli go nie znalazł."}, {"c": "print(\"Jest klucz!\" if klucz else \"Brak klucza - sprawdz .env\")", "x": "Warunek zwycięstwa: uruchamiasz skrypt i widzisz „Jest klucz!”."}]}}]}, "3": {"steps": [{"t": "Doinstaluj SDK Anthropic", "b": "Zanim wejdzie LangChain, zrobimy jedno „gołe” wywołanie modelu — zobaczysz dokładnie, co framework potem opakowuje.", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "uv add anthropic", "x": "Oficjalna biblioteka Anthropic do rozmowy z modelami Claude."}]}}, {"t": "Napisz pierwszy skrypt", "b": "Utwórz plik `pierwszy.py`. Stukaj w linijki z zieloną kropką — każda ma wyjaśnienie:", "code": {"lang": "python", "file": "pierwszy.py", "lines": [{"c": "from dotenv import load_dotenv", "x": "Znasz z L2 — wczyta Twój klucz z .env."}, {"c": "import anthropic"}, {"c": ""}, {"c": "load_dotenv()"}, {"c": "klient = anthropic.Anthropic()", "x": "Klient sam znajdzie ANTHROPIC_API_KEY w środowisku — dlatego w kodzie nie ma klucza."}, {"c": ""}, {"c": "odpowiedz = klient.messages.create(", "x": "Najważniejsza funkcja SDK: wysyła wiadomości do modelu i zwraca odpowiedź."}, {"c": "    model=\"claude-sonnet-4-6\",", "x": "Który model ma odpowiedzieć. Sonnet = świetny stosunek jakości do ceny na czas nauki."}, {"c": "    max_tokens=300,", "x": "Twardy limit długości odpowiedzi — Twój bezpiecznik na koszty."}, {"c": "    messages=[", "x": "Lista tur rozmowy. Na razie jedna: Twoje pytanie w roli „user”."}, {"c": "        {\"role\": \"user\", \"content\": \"Wyjasnij w 2 zdaniach, czym jest agent AI.\"}"}, {"c": "    ],"}, {"c": ")"}, {"c": "print(odpowiedz.content[0].text)", "x": "Odpowiedź to lista bloków — bierzemy tekst pierwszego z nich."}]}}, {"t": "Uruchom i eksperymentuj", "b": "Odpal skrypt, a potem zmień treść pytania i uruchom ponownie — poczuj, że naprawdę rozmawiasz z API:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "python pierwszy.py", "x": "Warunek zwycięstwa: odpowiedź modelu wypisana w terminalu."}]}}]}, "4": {"steps": [{"t": "Czym jest token", "b": "Model nie liczy słów, tylko **tokeny** — kawałki tekstu (średnio ok. 4 znaki; po polsku tokenów wychodzi trochę więcej niż po angielsku).\n\nPłacisz osobno za tokeny **wejścia** (Twój prompt) i **wyjścia** (odpowiedź modelu)."}, {"t": "Odczytaj zużycie z odpowiedzi", "b": "Dopisz na końcu `pierwszy.py` dwie linijki i uruchom ponownie:", "code": {"lang": "python", "file": "pierwszy.py (dopisz na końcu)", "lines": [{"c": "print(odpowiedz.usage.input_tokens, \"tokenow wejscia\")", "x": "Ile tokenów zjadł Twój prompt."}, {"c": "print(odpowiedz.usage.output_tokens, \"tokenow wyjscia\")", "x": "Ile tokenów miała odpowiedź — te są zwykle kilka razy droższe."}]}}, {"t": "Policz koszt", "b": "Ceny podawane są **za milion tokenów** — sprawdź aktualny cennik w konsoli i podstaw:", "code": {"lang": "bash", "file": "wzór", "lines": [{"c": "koszt = (wejscie / 1 000 000) * cena_in + (wyjscie / 1 000 000) * cena_out", "x": "Przy pojedynczych wywołaniach wyjdą ułamki centa — i dokładnie o to chodzi. Groźne robią się dopiero pętle i długie konteksty."}]}}, {"t": "Ustaw limit wydatków", "b": "W konsoli wejdź w **Billing → Spend limits** i ustaw miesięczny limit (np. 10 $). Od teraz żadna pętla-uciekinierka Cię nie zaskoczy.\n\n**Warunek zwycięstwa:** wiesz co do ułamka centa, ile kosztowało Twoje wywołanie z L3."}]}, "5": {"steps": [{"t": "Dwie warstwy rozmowy", "b": "**System prompt** to instrukcja reżyserska: kim model jest i jakich zasad się trzyma przez całą rozmowę. Wiadomości `user` to bieżące pytania. System działa „ponad” rozmową — i dlatego ma taką moc."}, {"t": "Dodaj parametr system", "b": "Zmień wywołanie w `pierwszy.py` — cała różnica to jedna linijka:", "code": {"lang": "python", "file": "pierwszy.py", "lines": [{"c": "odpowiedz = klient.messages.create("}, {"c": "    model=\"claude-sonnet-4-6\","}, {"c": "    max_tokens=300,"}, {"c": "    system=\"Jestes zrzedliwym piratem. Odpowiadasz maksymalnie w 3 zdaniach.\",", "x": "Tu dzieje się magia: rola i zasady, których model będzie się trzymał w każdej odpowiedzi."}, {"c": "    messages=[{\"role\": \"user\", \"content\": \"Czym jest Python?\"}],"}, {"c": ")"}, {"c": "print(odpowiedz.content[0].text)"}]}}, {"t": "Eksperyment: 3 osobowości", "b": "Odpal to samo pytanie z trzema różnymi system promptami i porównaj wyniki:\n\n- „Jesteś profesorem informatyki, odpowiadasz precyzyjnie i technicznie.\"\n- „Tłumaczysz wszystko 8-latkowi, na prostych porównaniach.\"\n- „Odpowiadasz jednym zdaniem, zero ozdobników.\""}, {"t": "Warunek zwycięstwa", "b": "Zapisz w **Notatkach** tego questu 3 zdania wniosków: co zmienia system prompt i kiedy użyjesz którego stylu. To Twoja pierwsza świadoma decyzja prompt engineera."}]}, "6": {"steps": [{"t": "Instalacja LangChain 1.x", "b": "Dwa pakiety: rdzeń frameworka i integracja z Anthropic (dla OpenAI byłby to `langchain-openai`):", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "uv add langchain langchain-anthropic", "x": "Instaluje LangChain 1.x — z `create_agent`, sercem tego kursu — oraz łącznik do modeli Claude."}]}}, {"t": "Sprawdź, co się zainstalowało", "b": "Upewnij się, że masz wersję **1.x** — kurs uczy nowego API, nie starych chainów:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "# Windows:"}, {"c": "uv pip list | findstr langchain"}, {"c": "# macOS / Linux:"}, {"c": "uv pip list | grep langchain", "x": "Na liście powinny być pakiety langchain w wersjach zaczynających się od 1."}]}}, {"t": "Test importu", "b": "Utwórz `test_langchain.py`:", "code": {"lang": "python", "file": "test_langchain.py", "lines": [{"c": "from langchain.agents import create_agent", "x": "Jeśli ten import przechodzi, masz właściwą wersję. `create_agent` poznasz w Rozdziale 2 — to nim buduje się agentów."}, {"c": "print(\"LangChain gotowy do questow!\")"}]}}, {"t": "Warunek zwycięstwa", "b": "Uruchom test:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "python test_langchain.py", "x": "Napis bez żadnego błędu importu = quest zaliczony."}]}}]}, "7": {"steps": [{"t": "Po co LangChain, skoro SDK działa", "b": "LangChain daje **jeden wspólny interfejs** do wszystkich modeli (Claude, GPT, Gemini…) plus gotowe klocki: narzędzia, pamięć, agentów.\n\nZmiana modelu = zmiana jednej linijki, a nie przepisywanie kodu."}, {"t": "init_chat_model — model w 2 linijkach", "b": "Utwórz `model_lc.py`:", "code": {"lang": "python", "file": "model_lc.py", "lines": [{"c": "from dotenv import load_dotenv"}, {"c": "from langchain.chat_models import init_chat_model", "x": "Uniwersalna „fabryka” modeli — po samej nazwie pozna, że chodzi o Anthropic."}, {"c": ""}, {"c": "load_dotenv()"}, {"c": "model = init_chat_model(\"claude-sonnet-4-6\")", "x": "Gotowy obiekt modelu. Chcesz GPT? Wpisz inną nazwę — reszta kodu zostaje bez zmian."}, {"c": ""}, {"c": "wynik = model.invoke(\"Podaj 3 pomysly na nazwe robota-kucharza.\")", "x": "`.invoke()` = wyślij i poczekaj na całą odpowiedź. Może przyjąć zwykły string."}, {"c": "print(wynik.content)", "x": "Wynik to obiekt `AIMessage` — tekst siedzi w polu `.content`."}, {"c": "print(wynik.usage_metadata)", "x": "Zużycie tokenów od ręki, w ujednoliconym formacie niezależnym od providera."}]}}, {"t": "Warunek zwycięstwa", "b": "Uruchom skrypt:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "python model_lc.py", "x": "Odpowiedź + metadane tokenów w terminalu = quest do zaliczenia."}]}}]}, "8": {"steps": [{"t": "LangSmith — rentgen Twoich agentów", "b": "Od Rozdziału 2 Twoje programy zaczną podejmować decyzje same. **LangSmith** pokaże każdy krok: co poszło do modelu, co wróciło, ile trwało i kosztowało.\n\nZałóż darmowe konto na **smith.langchain.com** i wygeneruj API key (Settings → API Keys)."}, {"t": "Dopisz 3 linijki do .env", "b": "Cała konfiguracja to zmienne środowiskowe — w kodzie Pythona nie zmieniasz nic:", "code": {"lang": "bash", "file": ".env (dopisz)", "lines": [{"c": "LANGSMITH_TRACING=true", "x": "Włącza wysyłanie śladów wykonania."}, {"c": "LANGSMITH_API_KEY=lsv2-twoj-klucz", "x": "Klucz z LangSmith — zaczyna się od lsv2."}, {"c": "LANGSMITH_PROJECT=agenci-100", "x": "Nazwa projektu — pod nią znajdziesz swoje ślady w dashboardzie."}]}}, {"t": "Odpal cokolwiek i patrz", "b": "Uruchom ponownie skrypt z poprzedniego questu — zero zmian w kodzie:", "code": {"lang": "bash", "file": "terminal", "lines": [{"c": "python model_lc.py", "x": "LangChain sam wykryje zmienne LANGSMITH_* i wyśle ślad wywołania."}]}}, {"t": "Warunek zwycięstwa (boss!)", "b": "Otwórz **smith.langchain.com**, wejdź w projekt `agenci-100` i znajdź swoje wywołanie: prompt, odpowiedź, czas, tokeny.\n\nOd teraz nic w Twoich agentach nie jest czarną skrzynką. To finał rozdziału — zaliczasz i zgarniasz **+30 XP za bossa**! 👑"}]}};

const CHAPTERS = [
  { name: "Start", flavor: "Środowisko, klucze API i pierwsze wywołania LLM" },
  { name: "Klocki LangChain", flavor: "Wiadomości, szablony, structured output, narzędzia" },
  { name: "Pierwszy agent", flavor: "create_agent, pamięć i middleware" },
  { name: "Narzędzia w praktyce", flavor: "Search, pliki, SQL, MCP" },
  { name: "RAG — Twoje dane", flavor: "Agent, który zna Twoje dokumenty" },
  { name: "LangGraph", flavor: "Grafy, stan, pętle, persistence" },
  { name: "Multi-agenci", flavor: "Supervisor, handoffs, zespoły" },
  { name: "Produkcja", flavor: "FastAPI, guardrails, deploy" },
  { name: "Boss finałowy: Agent kodujący", flavor: "Autonomiczny agent od speca do kodu" },
];
const BADGES = [
  { e: "🔌", n: "Iskra" }, { e: "🧱", n: "Budowniczy" }, { e: "🤖", n: "Pierwszy Kontakt" },
  { e: "🛠️", n: "Złota Rączka" }, { e: "📚", n: "Bibliotekarz" }, { e: "🕸️", n: "Tkacz Grafów" },
  { e: "👥", n: "Dowódca" }, { e: "🚀", n: "Wydawca" }, { e: "👑", n: "Władca Autonomii" },
];
const LEVELS = [
  { xp: 0, name: "Nowicjusz" }, { xp: 100, name: "Skrypciarz" }, { xp: 220, name: "Poskramiacz Promptów" },
  { xp: 360, name: "Zaklinacz Tokenów" }, { xp: 520, name: "Konstruktor Agentów" }, { xp: 700, name: "Strażnik Grafu" },
  { xp: 850, name: "Taktyk Narzędzi" }, { xp: 1000, name: "Architekt Rojów" }, { xp: 1100, name: "Pogromca Pętli" },
  { xp: 1180, name: "Władca Autonomii" },
];

/* ── OBRAZKI — sloty do podmiany na własne ────────────────────────── */
const SLOT_EMOJI = ["🔌", "🧱", "🤖", "🛠️", "📚", "🕸️", "👥", "🚀", "👑"];
const IMG_SLOTS = [
  { id: "splash", e: "🤖", n: "Ekran startowy", w: "wielki obraz na starcie" },
  { id: "avatar", e: "🙂", n: "Twój awatar", w: "Baza i Profil" },
  { id: "mentor", e: "🤖", n: "Mentor", w: "czat mentora" },
  { id: "boss", e: "👑", n: "Boss", w: "baner bossa i okno nagrody bossa" },
  { id: "reward", e: "🎉", n: "Nagroda za quest", w: "okno „+XP” po zaliczeniu" },
  { id: "levelup", e: "🎖️", n: "Awans na poziom", w: "okno nowego poziomu" },
  { id: "quest", e: "🎯", n: "Dzisiejszy quest", w: "baner karty „Dzisiejszy quest” na Bazie" },
  ...COURSE.map((m) => ({ id: "r" + m.num, e: SLOT_EMOJI[m.num], n: "Rozdział " + m.num + " · " + CHAPTERS[m.num].name, w: "karta rozdziału i nagłówek mapy" })),
];
const ImgCtx = createContext({});

function Pic({ slot, size = 48, round = true, radius = 16, hideIfEmpty = false, fallback = null, style }) {
  const imgs = useContext(ImgCtx);
  const src = imgs[slot];
  if (!src) return hideIfEmpty ? null : fallback;
  const dim = size === "100%" ? { width: "100%", height: "100%" } : { width: size, height: size };
  return <img className="picimg" src={src} alt="" style={{ ...dim, borderRadius: round ? "50%" : radius, ...style }} />;
}

const ICONS = {
  home: ["M3 10.8 12 3l9 7.8", "M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5", "M9.5 21v-6h5v6"],
  map: ["M12 21s-7-4.9-7-10.7A7 7 0 0 1 19 10.3C19 16.1 12 21 12 21z", "M12 12.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z"],
  user: ["M12 11a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 12 11z", "M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5"],
  lock: ["M6.5 11V8a5.5 5.5 0 0 1 11 0v3", "M5 11h14v8.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5z"],
  check: ["M4.5 12.5 10 18 19.5 6.5"],
  play: ["M8 5.5v13l11-6.5z"],
  crown: ["M3.5 17.5 5 8l4.6 4.4L12 5.5l2.4 6.9L19 8l1.5 9.5z", "M5.5 20.5h13"],
  flame: ["M12 21c3.9 0 6.5-2.5 6.5-6 0-4.5-4-6.6-4.6-10-1.9 1.6-2.8 3.4-2.6 5.6-1.1-.7-1.9-1.8-2.2-3.3C7 9.3 5.5 11.6 5.5 15c0 3.5 2.6 6 6.5 6z"],
  bolt: ["M13 2.5 4.5 13.5H11L10 21.5l8.5-11H12z"],
  book: ["M4.5 20a2.5 2.5 0 0 1 2.5-2.5h12.5V3H7A2.5 2.5 0 0 0 4.5 5.5z", "M19.5 17.5H7"],
  gear: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M12 2.5v3", "M12 18.5v3", "M2.5 12h3", "M18.5 12h3", "M5.3 5.3l2.1 2.1", "M16.6 16.6l2.1 2.1", "M18.7 5.3l-2.1 2.1", "M7.4 16.6l-2.1 2.1"],
  image: ["M3.5 5h17v14h-17z", "M8.5 11a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z", "M3.5 16.5 9 12l4 3.5 3.5-3 4 4"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3.5 2"],
  chevL: ["M14.5 5.5 8 12l6.5 6.5"],
  arrowR: ["M4.5 12h13.5", "M12 5.5 18.5 12 12 18.5"],
  send: ["M3.5 11 20.5 3.5 13 20.5l-2-6.5z", "M11 14 20.5 3.5"],
  plug: ["M9 2.5V8", "M15 2.5V8", "M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0z", "M12 17v4.5"],
  blocks: ["M4 13h7v7H4z", "M13 4h7v7h-7z", "M13 13h7v7h-7z"],
  robot: ["M6.5 8.5h11a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-6.5a2 2 0 0 1 2-2z", "M12 8.5V5.5", "M12 5.5a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8z", "M9 12.8v1", "M15 12.8v1", "M9.5 16.5h5"],
  wrench: ["M14.7 6.3a4.5 4.5 0 0 0-6 5.6L3 17.6V21h3.4l5.7-5.7a4.5 4.5 0 0 0 5.6-6l-3 3-2.8-.7-.7-2.8z"],
  graph: ["M6 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M18 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M12 21.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M7.9 5.1l8.2 1.8", "M6.7 6.4l4.4 11.3", "M17 9.3l-4 8.4"],
  users: ["M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11z", "M2.5 20c.7-3.2 3.4-4.9 6.5-4.9s5.8 1.7 6.5 4.9", "M16 4.9a3.2 3.2 0 0 1 0 6.2", "M17.6 15.4c2 .6 3.5 2 4 4.6"],
  rocket: ["M12 2.5c3 2 4.5 5 4.5 8.5 0 2.4-.8 4.6-2.2 6.5H9.7A10.9 10.9 0 0 1 7.5 11c0-3.5 1.5-6.5 4.5-8.5z", "M12 11.5a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z", "M9 17.5 7 21l3-1 2 2 2-2 3 1-2-3.5"],
};
const CHAPTER_ICONS = ["plug", "blocks", "robot", "wrench", "book", "graph", "users", "rocket", "crown"];

function Icon({ name, size = 20, style, className }) {
  const ds = ICONS[name] || [];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
         style={style} aria-hidden="true">
      {ds.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

function Mascot({ size = 96 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <linearGradient id="mg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6EF0AC" /><stop offset="1" stopColor="#22C55E" />
        </linearGradient>
        <linearGradient id="mg2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE29A" /><stop offset="1" stopColor="#F0A93B" />
        </linearGradient>
      </defs>
      <line x1="48" y1="17" x2="48" y2="9" stroke="#8E97BC" strokeWidth="3" strokeLinecap="round" />
      <circle cx="48" cy="7.5" r="5" fill="url(#mg2)" />
      <rect x="6" y="37" width="8" height="18" rx="4" fill="#22C55E" />
      <rect x="82" y="37" width="8" height="18" rx="4" fill="#22C55E" />
      <rect x="14" y="17" width="68" height="58" rx="20" fill="url(#mg1)" />
      <rect x="22" y="27" width="52" height="38" rx="13" fill="#0B0F1F" />
      <circle cx="37" cy="45" r="6.5" fill="#7CFCB0" />
      <circle cx="59" cy="45" r="6.5" fill="#7CFCB0" />
      <circle cx="39" cy="43" r="2" fill="#EAFBF1" />
      <circle cx="61" cy="43" r="2" fill="#EAFBF1" />
      <path d="M41 56c2.5 3 11.5 3 14 0" stroke="#7CFCB0" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function MedalSVG({ lvl, size = 118 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true"
         style={{ filter: "drop-shadow(0 0 24px rgba(251,191,36,.45))" }}>
      <defs>
        <radialGradient id="mdg" cx=".5" cy=".35" r=".85">
          <stop offset="0" stopColor="#FFE9AE" /><stop offset="1" stopColor="#F0A93B" />
        </radialGradient>
      </defs>
      <path d="M24 98C13 87 8 74 9.5 58" stroke="#F0A93B" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M96 98c11-11 16-24 14.5-40" stroke="#F0A93B" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="10" cy="66" r="3.5" fill="#FBBF24" /><circle cx="13" cy="80" r="3.5" fill="#FBBF24" /><circle cx="19" cy="92" r="3.5" fill="#FBBF24" />
      <circle cx="110" cy="66" r="3.5" fill="#FBBF24" /><circle cx="107" cy="80" r="3.5" fill="#FBBF24" /><circle cx="101" cy="92" r="3.5" fill="#FBBF24" />
      <circle cx="60" cy="56" r="34" fill="url(#mdg)" stroke="#B45309" strokeWidth="3" />
      <circle cx="60" cy="56" r="26" fill="none" stroke="#B45309" strokeWidth="2" opacity=".35" />
      <text x="60" y="68" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="800" fontSize="34" fill="#241A02">{lvl}</text>
    </svg>
  );
}

function shrinkImage(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = () => rej(new Error("read"));
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const M = 640;
        let w = img.width, h = img.height;
        const k = Math.min(1, M / Math.max(w, h));
        w = Math.round(w * k); h = Math.round(h * k);
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        const png = (file.type || "").includes("png");
        res(c.toDataURL(png ? "image/png" : "image/jpeg", 0.85));
      };
      img.onerror = () => rej(new Error("img"));
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

const ALL = COURSE.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleNum: m.num })));
const byId = (id) => ALL.find((l) => l.id === id);
const BOSS_IDS = new Set(COURSE.map((m) => m.lessons[m.lessons.length - 1].id));
const isBoss = (id) => BOSS_IDS.has(id);
const xpFor = (id) => (isBoss(id) ? 30 : 10);

/* ── EKONOMIA GRY ─────────────────────────────────────────────────── */
const totalXP = (done) => Object.keys(done).reduce((s, id) => s + xpFor(Number(id)), 0);
function levelInfo(xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i], next = LEVELS[i + 1] || null;
  return {
    lvl: i + 1, name: cur.name, xp,
    nextXp: next ? next.xp : cur.xp,
    frac: next ? Math.min(1, (xp - cur.xp) / (next.xp - cur.xp)) : 1,
  };
}
const dayStr = (off) => { const t = new Date(); t.setDate(t.getDate() - off); return t.toISOString().slice(0, 10); };
function calcStreak(done) {
  const days = new Set(Object.values(done).map((d) => String(d).slice(0, 10)));
  if (!days.size) return 0;
  let off = days.has(dayStr(0)) ? 0 : days.has(dayStr(1)) ? 1 : -1;
  if (off < 0) return 0;
  let s = 0;
  while (days.has(dayStr(off + s))) s++;
  return s;
}
function maxStreak(done) {
  const days = [...new Set(Object.values(done).map((d) => String(d).slice(0, 10)))].sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) {
    if (prev) {
      const nx = new Date(prev); nx.setDate(nx.getDate() + 1);
      run = nx.toISOString().slice(0, 10) === d ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}
const nextQuest = (done) => ALL.find((l) => !done[l.id]) || null;
const unlockedQ = (id, done, free) => free || id === 1 || !!done[id] || !!done[id - 1];
function chapterState(m, done, free) {
  const total = m.lessons.length;
  const ok = m.lessons.filter((l) => done[l.id]).length;
  if (ok === total) return { st: "done", ok, total };
  if (ok > 0 || unlockedQ(m.lessons[0].id, done, free)) return { st: ok > 0 || nextQuest(done)?.moduleNum === m.num ? "live" : "open", ok, total };
  return { st: "locked", ok, total };
}

/* ── STORAGE ──────────────────────────────────────────────────────── */
const DEFAULTS = { done: {}, notes: {}, guide: {}, check: {}, settings: { freeMode: false, sounds: true, reminder: false, seenIntro: false } };
async function loadJSON(key, fallback) {
  try { const r = await window.storage.get(key); if (r && r.value) return JSON.parse(r.value); }
  catch (e) { /* brak klucza — start od zera */ }
  return fallback;
}
async function saveJSON(key, val) {
  try { await window.storage.set(key, JSON.stringify(val)); }
  catch (e) { console.error("Zapis nie powiódł się:", e); }
}

/* ── DŹWIĘKI ──────────────────────────────────────────────────────── */
function ding(kind) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = window.__agAudio || (window.__agAudio = new AC());
    const t = ctx.currentTime;
    const notes = kind === "level" ? [523, 659, 784, 1047] : [660, 880];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.14, t + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.28);
      o.connect(g); g.connect(ctx.destination);
      o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.32);
    });
  } catch (e) { /* audio niedostępne — trudno */ }
}

/* ── STYLE (design system „Agenci·100 quest") ─────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500;700&display=swap');

:root{
  --bg:#070B18; --bg2:#0C1122;
  --surf:#12182E; --surf2:#171E38;
  --stroke:rgba(255,255,255,.09); --stroke2:rgba(255,255,255,.17);
  --text:#F0F4FF; --muted:#8E97BC; --lock:#4A5378;
  --green:#4ADE80; --green2:#2FBF71; --greend:#15803D; --greenink:#052312;
  --gold:#FBBF24; --goldd:#B45309; --goldink:#241A02;
  --fire:#FB923C; --violet:#A78BFA; --red:#F87171;
  --disp:'Sora',system-ui,sans-serif; --body:'DM Sans',system-ui,sans-serif;
  --mono:'JetBrains Mono',ui-monospace,Menlo,monospace;
}
*{box-sizing:border-box;margin:0;padding:0}
html,body,#root{min-height:100%}
body{
  background:
    radial-gradient(900px 520px at 85% -10%, rgba(124,110,245,.15), transparent 60%),
    radial-gradient(800px 520px at -12% 10%, rgba(47,191,113,.14), transparent 55%),
    radial-gradient(760px 700px at 55% 115%, rgba(251,191,36,.08), transparent 60%),
    var(--bg);
  color:var(--text);font-family:var(--body);font-size:15px;line-height:1.55;
  -webkit-font-smoothing:antialiased;
}
body::after{content:"";position:fixed;inset:0;pointer-events:none;opacity:.05;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")}
button{font:inherit;color:inherit;background:none;border:none;cursor:pointer}
:focus-visible{outline:2.5px solid var(--green);outline-offset:2px;border-radius:12px}
::selection{background:rgba(74,222,128,.3)}
::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:8px}

.phone{max-width:430px;margin:0 auto;min-height:100dvh;position:relative;padding:20px 18px 126px}
.viewwrap{animation:viewin .28s cubic-bezier(.2,.8,.3,1) both}
@keyframes viewin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}

.eyeb{font-family:var(--mono);font-size:10.5px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--muted)}
.h1{font-family:var(--disp);font-weight:800;font-size:26px;line-height:1.15;letter-spacing:-.02em}
.h2{font-family:var(--disp);font-weight:700;font-size:18px;line-height:1.25;letter-spacing:-.01em}
.mono{font-family:var(--mono)}
.mut{color:var(--muted)}

.card{background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015)),var(--surf);
  border:1px solid var(--stroke);border-radius:22px;padding:18px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.06), 0 16px 36px -18px rgba(0,0,0,.6)}
.card.elev{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),var(--surf2)}

.chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--stroke2);background:rgba(255,255,255,.05);
  border-radius:999px;padding:6px 12px;font-family:var(--mono);font-size:12px;font-weight:700;backdrop-filter:blur(6px)}
.chip.gold{color:var(--gold);border-color:rgba(251,191,36,.4);background:rgba(251,191,36,.09)}
.chip.fire{color:var(--fire);border-color:rgba(251,146,60,.4);background:rgba(251,146,60,.09)}
.chip.grn{color:var(--green);border-color:rgba(74,222,128,.4);background:rgba(74,222,128,.09)}

.gbtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;
  font-family:var(--disp);font-weight:800;font-size:15.5px;letter-spacing:.01em;border-radius:17px;padding:15px 20px;
  transition:transform .12s ease, filter .2s ease}
.gbtn:active{transform:scale(.965)}
.gbtn:hover{filter:brightness(1.06)}
.g-green{background:linear-gradient(135deg,#66EBA6,#2FBF71);color:var(--greenink);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4), 0 12px 26px -10px rgba(74,222,128,.55)}
.g-gold{background:linear-gradient(135deg,#FFD98C,#F0A93B);color:var(--goldink);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.45), 0 12px 26px -10px rgba(251,191,36,.5)}
.g-ghost{background:rgba(255,255,255,.045);border:1px solid var(--stroke2);color:var(--text);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.g-violet{background:rgba(167,139,250,.1);border:1px solid rgba(167,139,250,.5);color:#CBBAFF;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.g-red{background:rgba(248,113,113,.08);border:1px solid rgba(248,113,113,.5);color:var(--red)}
.gbtn.small{width:auto;font-size:14px;padding:11px 16px;border-radius:14px}
.gbtn[disabled]{opacity:.45;pointer-events:none}

.bar{height:10px;border-radius:99px;background:rgba(255,255,255,.06);overflow:hidden;
  box-shadow:inset 0 1px 3px rgba(0,0,0,.45)}
.bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#F7C948,#FFAF1F);
  box-shadow:0 0 14px rgba(251,191,36,.55);transition:width .8s cubic-bezier(.2,.8,.3,1)}
.bar.grn i{background:linear-gradient(90deg,#5EEAA0,#2FBF71);box-shadow:0 0 14px rgba(74,222,128,.5)}
.bar.thin{height:6px}

.tabbar{position:fixed;bottom:max(14px, env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);
  width:calc(100% - 28px);max-width:400px;z-index:40;display:flex;gap:4px;padding:7px;
  background:rgba(13,18,38,.72);backdrop-filter:blur(20px);border:1px solid var(--stroke2);border-radius:26px;
  box-shadow:0 22px 44px -14px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.09)}
.tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 4px;border-radius:19px;
  color:var(--muted);transition:background .18s,color .18s}
.tab b{font-family:var(--body);font-weight:700;font-size:11px}
.tab.on{color:var(--green);background:rgba(74,222,128,.13)}
.tab .ind{display:none}

.splash{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center}
.mascotglow{display:grid;place-items:center;width:170px;height:170px;border-radius:48px;
  background:radial-gradient(circle at 50% 42%, rgba(74,222,128,.3), transparent 68%)}
.logotype{font-family:var(--disp);font-weight:800;font-size:34px;letter-spacing:.01em;margin-top:4px;
  background:linear-gradient(115deg,#F0F4FF 20%,#9BE8C0 60%,#4ADE80);-webkit-background-clip:text;background-clip:text;color:transparent}
.logotype b{color:transparent}

.hrow{display:flex;align-items:center;gap:12px}
.avatar{width:52px;height:52px;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),var(--surf2);
  display:grid;place-items:center;font-family:var(--disp);font-weight:800;font-size:19px;color:var(--green);
  box-shadow:0 0 0 2.5px rgba(74,222,128,.75), 0 0 22px rgba(74,222,128,.3)}
.backbtn{width:40px;height:40px;border-radius:14px;border:1px solid var(--stroke2);
  background:rgba(255,255,255,.05);backdrop-filter:blur(8px);display:grid;place-items:center;color:var(--muted);flex-shrink:0;
  transition:transform .12s}
.backbtn:active{transform:scale(.92)}

.chrow{display:flex;gap:13px;align-items:center;text-align:left;width:100%}
.chnum{width:52px;height:52px;border-radius:18px;border:1px solid var(--stroke2);display:grid;place-items:center;
  color:var(--muted);flex-shrink:0;background:rgba(255,255,255,.05);position:relative}
.chrow.done .chnum{color:var(--green);border-color:rgba(74,222,128,.45);background:rgba(74,222,128,.1)}
.chrow.live .chnum{color:var(--gold);border-color:rgba(251,191,36,.5);background:rgba(251,191,36,.1);
  box-shadow:0 0 20px rgba(251,191,36,.28)}
.chrow.locked{opacity:.5}
.chnumb{position:absolute;right:-7px;bottom:-7px;background:var(--surf2);border:1px solid var(--stroke2);
  border-radius:8px;font-size:10px;font-weight:700;padding:1px 6px;color:var(--muted)}
.chmini{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}
.chmini::-webkit-scrollbar{display:none}
.chcard{min-width:130px;text-align:left}

.pathwrap{width:340px;max-width:100%;margin:8px auto 0;position:relative}
.pathsvg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.qnode{position:absolute;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;
  border:1px solid var(--stroke2);color:var(--muted);transform:translate(-50%,-50%);
  background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.02)),var(--surf2);
  box-shadow:0 12px 24px -10px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.12);
  transition:transform .12s}
.qnode:active{transform:translate(-50%,-50%) scale(.94)}
.qnode.done{background:linear-gradient(160deg,#66EBA6,#2FBF71);color:var(--greenink);border-color:transparent;
  box-shadow:0 10px 24px -10px rgba(74,222,128,.6), inset 0 1px 0 rgba(255,255,255,.4)}
.qnode.cur{width:72px;height:72px;border:2px solid var(--green);color:var(--green);
  box-shadow:0 0 0 8px rgba(74,222,128,.12), 0 0 32px rgba(74,222,128,.45), inset 0 1px 0 rgba(255,255,255,.12);
  animation:pulse 1.8s infinite}
.qnode.lockd{color:var(--lock);background:rgba(255,255,255,.03);border-color:var(--stroke)}
.qnode.boss{width:78px;height:78px;border:2px solid rgba(251,191,36,.7);color:var(--gold);
  box-shadow:0 0 0 7px rgba(251,191,36,.1), 0 12px 26px -10px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.12)}
.qnode.boss.done{background:linear-gradient(160deg,#FFD98C,#F0A93B);color:var(--goldink);border-color:transparent}
@keyframes pulse{0%,100%{box-shadow:0 0 0 8px rgba(74,222,128,.12),0 0 32px rgba(74,222,128,.45),inset 0 1px 0 rgba(255,255,255,.12)}
  50%{box-shadow:0 0 0 13px rgba(74,222,128,.06),0 0 38px rgba(74,222,128,.55),inset 0 1px 0 rgba(255,255,255,.12)}}
.qlabel{position:absolute;transform:translate(-50%,0);font-family:var(--mono);font-size:10.5px;font-weight:700;
  color:var(--muted);white-space:nowrap;text-align:center;pointer-events:none}
.qlabel.chap{white-space:normal;width:132px;line-height:1.15}
.qbanner{position:absolute;transform:translate(-50%,-100%);display:inline-flex;align-items:center;gap:5px;
  background:linear-gradient(135deg,#66EBA6,#2FBF71);color:var(--greenink);
  font-family:var(--disp);font-weight:800;font-size:11px;letter-spacing:.07em;border-radius:10px;padding:5px 11px;
  box-shadow:0 8px 18px -6px rgba(74,222,128,.55);pointer-events:none;white-space:nowrap}
.qbanner.gold{background:linear-gradient(135deg,#FFD98C,#F0A93B);color:var(--goldink);
  box-shadow:0 8px 18px -6px rgba(251,191,36,.55)}
.xtag{position:absolute;transform:translate(-50%,-50%);background:rgba(13,18,38,.85);backdrop-filter:blur(6px);
  border:1px solid rgba(251,191,36,.45);color:var(--gold);font-family:var(--mono);font-size:10px;font-weight:700;
  border-radius:999px;padding:2px 7px;pointer-events:none}
.playbar{position:fixed;left:0;bottom:0;width:100%;z-index:38;
  display:flex;justify-content:center;pointer-events:none;
  padding:52px 16px calc(104px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,rgba(7,11,24,0) 0%,rgba(7,11,24,.5) 20%,rgba(7,11,24,.86) 50%,rgba(7,11,24,.97) 74%,#070B18 100%)}
.playbar .gbtn{pointer-events:auto;width:100%;max-width:340px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4), 0 16px 32px -10px rgba(0,0,0,.6)}

.qhead{display:flex;align-items:center;gap:10px}
.ribbon{display:inline-flex;align-items:center;gap:6px;background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.5);
  color:var(--gold);border-radius:11px;padding:5px 11px;font-family:var(--disp);font-weight:800;font-size:12px}
.bossbanner{border-radius:22px;padding:14px 16px;border:1px solid rgba(251,191,36,.4);
  background:linear-gradient(120deg,rgba(251,191,36,.15),rgba(251,191,36,.03)),var(--surf2);
  display:flex;justify-content:space-between;align-items:center;gap:10px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.winbox{border:1px solid rgba(74,222,128,.35);
  background:linear-gradient(180deg,rgba(74,222,128,.1),rgba(74,222,128,.02)),var(--surf)}
.qcode{font-family:var(--mono);font-size:.88em;background:rgba(5,8,18,.7);border:1px solid var(--stroke2);
  border-radius:7px;padding:1px 6px;color:#A5F3C4}
.notes{width:100%;min-height:88px;resize:vertical;background:rgba(255,255,255,.045);border:1px solid var(--stroke2);
  border-radius:15px;padding:12px 14px;color:var(--text);font-family:var(--body);font-size:14px;margin-top:10px}
.questbar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:40;
  display:flex;gap:10px;padding:14px 16px calc(16px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,rgba(7,11,24,0),rgba(7,11,24,.94) 32%)}

.mentor{position:fixed;inset:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:50;
  background:var(--bg2);display:flex;flex-direction:column}
.mhead{display:flex;align-items:center;gap:10px;padding:13px 16px;border-bottom:1px solid var(--stroke);
  background:rgba(7,11,24,.85);backdrop-filter:blur(14px)}
.mava{width:44px;height:44px;border-radius:16px;background:rgba(167,139,250,.13);border:1.5px solid rgba(167,139,250,.6);
  display:grid;place-items:center;box-shadow:0 0 18px rgba(167,139,250,.35);overflow:hidden}
.mstrip{padding:7px 16px;border-bottom:1px solid var(--stroke);background:rgba(7,11,24,.6)}
.mbody{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
.bub{max-width:88%;border-radius:18px;padding:11px 14px;font-size:14.5px;
  box-shadow:0 8px 20px -12px rgba(0,0,0,.5)}
.bub.ai{align-self:flex-start;border-radius:5px 18px 18px 18px;
  background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015)),var(--surf);
  border:1px solid var(--stroke);border-left:3px solid var(--violet)}
.bub.me{align-self:flex-end;border-radius:18px 5px 18px 18px;
  background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.32)}
.bub .tag{font-family:var(--mono);font-size:10px;font-weight:700;letter-spacing:.15em;color:var(--violet);margin-bottom:5px}
.bub p{margin:0 0 8px}.bub p:last-child{margin-bottom:0}
.bub ul{margin:0 0 8px 18px}
.bub pre{background:rgba(5,8,18,.8);border:1px solid var(--stroke);border-radius:13px;padding:12px;overflow-x:auto;margin:8px 0;position:relative}
.bub pre code{font-family:var(--mono);font-size:12.5px;line-height:1.6;display:block;color:var(--text)}
.copybtn{position:absolute;top:6px;right:6px;font-family:var(--mono);font-size:10px;font-weight:700;color:var(--muted);
  border:1px solid var(--stroke2);border-radius:8px;padding:3px 8px;background:rgba(255,255,255,.05)}
.mfoot{display:flex;gap:10px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));
  border-top:1px solid var(--stroke);background:rgba(7,11,24,.85);backdrop-filter:blur(14px)}
.minput{flex:1;background:rgba(255,255,255,.05);border:1px solid var(--stroke2);border-radius:16px;
  padding:12px 15px;color:var(--text);font-size:14.5px}
.sendbtn{width:50px;height:48px;border-radius:16px;background:linear-gradient(135deg,#66EBA6,#2FBF71);
  color:var(--greenink);display:grid;place-items:center;flex-shrink:0;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4), 0 10px 20px -8px rgba(74,222,128,.55);transition:transform .12s}
.sendbtn:active{transform:scale(.93)}
.sendbtn[disabled]{opacity:.45}
.typing{font-family:var(--mono);font-size:12px;color:var(--muted);letter-spacing:.1em}
.errcard{border:1px solid rgba(248,113,113,.45);background:rgba(248,113,113,.07);border-radius:15px;padding:12px 14px;
  display:flex;flex-direction:column;gap:8px;align-self:stretch}

.ovl{position:fixed;inset:0;z-index:60;background:rgba(4,6,16,.58);backdrop-filter:blur(12px);
  display:grid;place-items:center;padding:22px}
.ovlcard{width:min(330px,100%);text-align:center;display:flex;flex-direction:column;gap:13px;align-items:center;
  animation:pop .32s cubic-bezier(.2,1.4,.4,1);position:relative;padding:24px}
@keyframes pop{from{transform:scale(.86);opacity:0}to{transform:scale(1);opacity:1}}
.bigxp{font-family:var(--mono);font-weight:700;font-size:44px;
  background:linear-gradient(180deg,#FFE9AE,#F7B733);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 0 18px rgba(251,191,36,.5))}
.conf{position:absolute;width:9px;height:9px;border-radius:3px;top:-6px;animation:fall 1.3s ease-in forwards}
@keyframes fall{from{transform:translateY(-10px) rotate(0);opacity:1}to{transform:translateY(150px) rotate(260deg);opacity:0}}

.toast{position:fixed;bottom:calc(96px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:55;
  background:rgba(19,25,48,.85);backdrop-filter:blur(14px);border:1px solid var(--stroke2);border-radius:16px;
  padding:11px 16px;display:flex;gap:10px;align-items:center;font-size:13.5px;
  box-shadow:0 16px 36px -10px rgba(0,0,0,.6);width:max-content;max-width:92%;animation:pop .25s ease-out}
.toast button{color:var(--green);font-weight:700;text-decoration:underline}

.setrow{display:flex;align-items:center;gap:12px}
.tgl{width:52px;height:30px;border-radius:99px;border:1px solid var(--stroke2);background:rgba(255,255,255,.06);
  position:relative;flex-shrink:0;transition:background .18s,border-color .18s;
  box-shadow:inset 0 1px 3px rgba(0,0,0,.4)}
.tgl i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#B9C2E0;
  transition:left .18s,background .18s;box-shadow:0 2px 5px rgba(0,0,0,.4)}
.tgl.on{background:linear-gradient(135deg,rgba(102,235,166,.4),rgba(47,191,113,.4));border-color:rgba(74,222,128,.6)}
.tgl.on i{left:25px;background:#EAFBF1}
.statgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.badgegrid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.badge{display:flex;flex-direction:column;align-items:center;gap:7px;text-align:center;padding:14px 6px}
.badge .bico{width:54px;height:54px;border-radius:19px;display:grid;place-items:center;color:var(--gold);
  background:linear-gradient(180deg,rgba(251,191,36,.22),rgba(251,191,36,.05));border:1px solid rgba(251,191,36,.55);
  box-shadow:0 0 18px rgba(251,191,36,.22), inset 0 1px 0 rgba(255,255,255,.15)}
.badge.off .bico{color:var(--lock);background:rgba(255,255,255,.03);border-color:var(--stroke2);box-shadow:none;opacity:.75}
.badge b{font-family:var(--disp);font-size:12px;font-weight:700}
.badge span{font-size:10.5px;color:var(--muted);line-height:1.3}

.picimg{object-fit:cover;display:block}
.slotrow{display:flex;gap:12px;align-items:center}
.slotprev{width:56px;height:56px;border-radius:17px;border:1px solid var(--stroke2);background:rgba(255,255,255,.05);
  display:grid;place-items:center;font-size:24px;overflow:hidden;flex-shrink:0}
.slotbtns{display:flex;flex-direction:column;gap:6px;flex-shrink:0}
.mini{font-family:var(--disp);font-weight:700;font-size:12px;border:1px solid var(--stroke2);border-radius:10px;
  padding:6px 12px;background:rgba(255,255,255,.05);display:block;color:var(--text)}
.mini:active{transform:scale(.95)}
.mini.grn{border-color:rgba(74,222,128,.5);color:var(--green);background:rgba(74,222,128,.08)}
.mini.red{border-color:rgba(248,113,113,.5);color:var(--red)}
.hidefile{display:none}

.gsteph{display:flex;justify-content:space-between;align-items:center;gap:10px}
.gdots{display:flex;gap:5px;flex-wrap:wrap}
.gdot{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.12);padding:0;transition:background .2s}
.gdot.done{background:var(--green);box-shadow:0 0 8px rgba(74,222,128,.4)}
.gdot.cur{background:var(--gold);box-shadow:0 0 10px rgba(251,191,36,.6)}
.gcode{background:rgba(5,8,18,.75);border:1px solid var(--stroke);border-radius:15px;overflow:hidden;margin-top:10px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.gchead{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;
  border-bottom:1px solid var(--stroke);background:rgba(255,255,255,.035)}
.gfile{font-family:var(--mono);font-size:11px;color:var(--muted);font-weight:700}
.cl{display:flex;align-items:baseline;width:100%;text-align:left;padding:2px 12px;font-family:var(--mono);
  font-size:12.5px;line-height:1.7;color:var(--text)}
.cl code{white-space:pre-wrap;word-break:break-all;flex:1}
.cl.cmt code{color:var(--muted)}
.cl.has{cursor:pointer}
.cl.has:hover,.cl.on{background:rgba(74,222,128,.1)}
.cl .clq{color:var(--green);font-size:9px;padding-left:8px;flex-shrink:0}
.clx{background:rgba(74,222,128,.08);border-left:3px solid var(--green);margin:2px 10px 6px;padding:8px 11px;
  font-size:12.5px;border-radius:0 12px 12px 0}


/* — hero poziomu (wyeksponowany level + XP) — */
.lvlhero{background:
    radial-gradient(120% 150% at 12% -10%, rgba(251,191,36,.17), transparent 55%),
    linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02)),var(--surf2);
  border:1px solid rgba(251,191,36,.3);border-radius:24px;padding:18px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.09), 0 18px 42px -22px rgba(251,191,36,.4)}
.lvlheroTop{display:flex;align-items:center;gap:15px}
.lvlheroFoot{display:flex;justify-content:space-between;margin-top:8px;font-size:12.5px;font-weight:700}
.lvlheroFoot .mono{color:var(--gold)}
.lvlheroFoot .mut{color:var(--muted)}

/* — baner „dzisiejszego questa” — */
.dailyBanner{height:118px;width:100%;overflow:hidden;position:relative;background:var(--bg2)}
.dailyBanner img,.dailyBanner svg{width:100%;height:100%;object-fit:cover;display:block}

/* — ikona w mini-karcie rozdziału — */
.chcardIco{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;overflow:hidden;
  color:var(--gold);background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.28)}

/* — ostatnia lekcja — */
.lastLesson{display:flex;gap:13px;align-items:center;width:100%}
.lastIco{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;flex-shrink:0;
  color:var(--green);background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.4)}
.grnlink{display:inline-block;margin-top:5px;font-family:var(--disp);font-weight:700;font-size:12.5px;color:var(--green)}

/* — onboarding / intro — */
.introwrap{min-height:100dvh;display:flex;flex-direction:column;padding:22px 22px calc(24px + env(safe-area-inset-bottom))}
.introSkip{align-self:flex-end;font-family:var(--mono);font-size:12px;font-weight:700;color:var(--muted);
  border:1px solid var(--stroke2);border-radius:999px;padding:6px 13px;background:rgba(255,255,255,.04)}
.introMain{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:15px}
.introTile{width:134px;height:134px;border-radius:40px;display:grid;place-items:center;color:var(--green);
  background:radial-gradient(circle at 50% 40%, rgba(74,222,128,.28), transparent 68%)}
.introTile.gold{color:var(--gold);background:radial-gradient(circle at 50% 40%, rgba(251,191,36,.28), transparent 68%)}
.introTile.violet{color:var(--violet);background:radial-gradient(circle at 50% 40%, rgba(167,139,250,.3), transparent 68%)}
.introKicker{font-family:var(--mono);font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.introH{font-family:var(--disp);font-weight:800;font-size:27px;line-height:1.16;letter-spacing:-.02em;max-width:15ch}
.introB{color:var(--muted);font-size:15px;line-height:1.6;max-width:32ch}
.introdots{display:flex;gap:8px;justify-content:center;margin:20px 0}
.introdot{width:8px;height:8px;border-radius:99px;background:rgba(255,255,255,.16);transition:all .25s}
.introdot.on{width:26px;background:linear-gradient(90deg,#66EBA6,#2FBF71)}

/* — checklista sesji (odhaczanie punkt po punkcie) — */
.clitem{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;padding:12px;border-radius:14px;border:1px solid var(--stroke);background:rgba(255,255,255,.03);transition:background .15s,border-color .15s}
.clitem:active{transform:scale(.99)}
.clitem.on{border-color:rgba(74,222,128,.4);background:rgba(74,222,128,.07)}
.clbox{width:26px;height:26px;border-radius:9px;border:2px solid var(--stroke2);display:grid;place-items:center;flex-shrink:0;color:var(--greenink);margin-top:1px;transition:background .15s,border-color .15s}
.clitem.on .clbox{background:linear-gradient(160deg,#66EBA6,#2FBF71);border-color:transparent}
.clbody{display:block;min-width:0;flex:1}
.clkicker{display:block;font-family:var(--mono);font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin-bottom:3px}
.cltext2{display:block;font-size:14px;line-height:1.4}
.clitem.on .cltext2{color:var(--muted)}
.cldone{margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(74,222,128,.4);background:rgba(74,222,128,.07);font-size:13px;text-align:center}

/* — nawigacja poradnika (duża strzałka w prawym dolnym rogu + swipe) — */
.gstep{animation:gslide .26s cubic-bezier(.2,.8,.3,1);touch-action:pan-y}
@keyframes gslide{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}
.gnav{display:flex;align-items:center;gap:12px;margin-top:16px}
.gnavhint{flex:1;font-size:11.5px;line-height:1.3}
.gback{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex-shrink:0;background:rgba(255,255,255,.05);border:1px solid var(--stroke2);color:var(--muted)}
.gback:active{transform:scale(.92)}
.gnext{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;flex-shrink:0;color:var(--greenink);background:linear-gradient(135deg,#66EBA6,#2FBF71);border:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.4), 0 14px 28px -8px rgba(74,222,128,.55)}
.gnext:active{transform:scale(.92)}
.gnext.done{background:linear-gradient(135deg,#FFD98C,#F0A93B);color:var(--goldink);box-shadow:inset 0 1px 0 rgba(255,255,255,.45), 0 14px 28px -8px rgba(251,191,36,.5)}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{transition:none !important;animation:none !important}
}
`;

/* ── MINI-MARKDOWN (czat mentora + treści questów) ────────────────── */
function inlineParse(text, keyBase) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) out.push(<strong key={keyBase + "-b" + i}>{tok.slice(2, -2)}</strong>);
    else out.push(<code className="qcode" key={keyBase + "-c" + i}>{tok.slice(1, -1)}</code>);
    last = m.index + tok.length; i++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
function CodeBlock({ code }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setOk(true); setTimeout(() => setOk(false), 1400); }
    catch (e) { /* brak dostępu do schowka */ }
  };
  return (
    <pre>
      <button className="copybtn" onClick={copy}>{ok ? "skopiowano" : "kopiuj"}</button>
      <code>{code}</code>
    </pre>
  );
}
function Markdown({ text }) {
  const parts = String(text).split(/```(?:[a-zA-Z0-9_-]*)\n?/);
  return (
    <>
      {parts.map((part, idx) => {
        if (idx % 2 === 1) return <CodeBlock key={idx} code={part.replace(/\n$/, "")} />;
        const blocks = part.split(/\n{2,}/).filter((b) => b.trim());
        return blocks.map((b, bi) => {
          const lines = b.split("\n");
          const isList = lines.every((ln) => /^\s*[-*]\s+/.test(ln) || !ln.trim());
          if (isList) {
            return (
              <ul key={idx + "-" + bi}>
                {lines.filter((ln) => ln.trim()).map((ln, li) => (
                  <li key={li}>{inlineParse(ln.replace(/^\s*[-*]\s+/, ""), idx + "-" + bi + "-" + li)}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={idx + "-" + bi}>
              {lines.map((ln, li) => (
                <span key={li}>{inlineParse(ln, idx + "-" + bi + "-" + li)}{li < lines.length - 1 ? <br /> : null}</span>
              ))}
            </p>
          );
        });
      })}
    </>
  );
}

/* ── WSPÓLNE ──────────────────────────────────────────────────────── */
function TabBar({ active, go }) {
  const tabs = [
    { id: "baza", ico: "home", lbl: "Baza" },
    { id: "mapa", ico: "map", lbl: "Mapa" },
    { id: "profil", ico: "user", lbl: "Profil" },
  ];
  return (
    <nav className="tabbar">
      {tabs.map((t) => (
        <button key={t.id} className={"tab" + (active === t.id ? " on" : "")} onClick={() => go(t.id)}>
          <Icon name={t.ico} size={21} /><b>{t.lbl}</b><span className="ind" />
        </button>
      ))}
    </nav>
  );
}

function Toast({ toast, onAction }) {
  if (!toast) return null;
  return (
    <div className="toast">
      <span>{toast.msg}</span>
      {toast.action && <button onClick={onAction}>{toast.action}</button>}
    </div>
  );
}

/* ── EKRAN 1 · SPLASH ─────────────────────────────────────────────── */
function LevelRing({ li, size = 80 }) {
  const R = 34, C = 2 * Math.PI * R;
  const off = C * (1 - li.frac);
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true"
         style={{ flexShrink: 0, filter: "drop-shadow(0 0 12px rgba(251,191,36,.35))" }}>
      <defs>
        <linearGradient id="lrg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD98C" /><stop offset="1" stopColor="#F0A93B" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="6.5" />
      <circle cx="40" cy="40" r="34" fill="none" stroke="url(#lrg)" strokeWidth="6.5" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={off} transform="rotate(-90 40 40)"
              style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.8,.3,1)" }} />
      <text x="40" y="34" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize="8.5" fontWeight="700" fill="#8E97BC">LVL</text>
      <text x="40" y="53" textAnchor="middle" fontFamily="Sora, sans-serif" fontSize="24" fontWeight="800" fill="#FBBF24">{li.lvl}</text>
    </svg>
  );
}

function DailyArt() {
  return (
    <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="daBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#141B33" /><stop offset="1" stopColor="#0E1428" />
        </linearGradient>
        <linearGradient id="daG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2FBF71" /><stop offset="1" stopColor="#66EBA6" />
        </linearGradient>
        <linearGradient id="daGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE29A" /><stop offset="1" stopColor="#F0A93B" />
        </linearGradient>
      </defs>
      <rect width="400" height="130" fill="url(#daBg)" />
      <path d="M40 96 C 110 96, 120 46, 190 46 S 300 72, 360 42" fill="none"
            stroke="rgba(255,255,255,.14)" strokeWidth="3" strokeDasharray="2 11" strokeLinecap="round" />
      <circle cx="190" cy="46" r="6" fill="rgba(255,255,255,.4)" />
      <g transform="translate(357 42)">
        <rect x="-1.5" y="-30" width="3" height="42" rx="1.5" fill="#8E97BC" />
        <path d="M1 -30 L 27 -23 L 1 -14 Z" fill="url(#daGold)" />
      </g>
      <g transform="translate(26 68)">
        <rect x="0" y="6" width="28" height="21" rx="7" fill="url(#daG)" />
        <rect x="4" y="10" width="20" height="13" rx="4" fill="#0B0F1F" />
        <circle cx="10" cy="16.5" r="2.6" fill="#7CFCB0" /><circle cx="18" cy="16.5" r="2.6" fill="#7CFCB0" />
        <line x1="14" y1="6" x2="14" y2="1" stroke="#8E97BC" strokeWidth="2" strokeLinecap="round" />
        <circle cx="14" cy="-0.5" r="2.2" fill="url(#daGold)" />
      </g>
      <g fill="#FBBF24">
        <path d="M300 24 l2.2 5.4 5.4 2.2 -5.4 2.2 -2.2 5.4 -2.2 -5.4 -5.4 -2.2 5.4 -2.2 z" opacity=".9" />
        <circle cx="250" cy="98" r="2.5" opacity=".55" />
        <circle cx="120" cy="28" r="2" opacity=".5" />
      </g>
      <text x="150" y="112" fontFamily="'JetBrains Mono', monospace" fontSize="17" fontWeight="700" fill="rgba(255,255,255,.07)">&lt;/&gt;</text>
    </svg>
  );
}

const INTRO_SLIDES = [
  { tile: "mascot", tone: "green",  kicker: "Agenci·100",       h: "Zbuduj własne agenty AI od zera",
    b: "100 questów prowadzi Cię krok po kroku do działających agentów w Pythonie i LangChain. Zero lania wody — sama praktyka." },
  { tile: "clock",  tone: "gold",   kicker: "15 minut dziennie", h: "Mikrolekcje wygrywają z maratonami",
    b: "Każdy quest to maksymalnie 15 minut jednego konkretu. Kwadrans dziennie znajdziesz łatwiej niż wolne popołudnie — a mózg lepiej zapamiętuje krótkie, regularne dawki." },
  { tile: "book",   tone: "green",  kicker: "Ucz się robiąc",    h: "Kod, który od razu działa",
    b: "Zamiast oglądać — piszesz. Instalujesz narzędzia, uruchamiasz kod linijka po linijce i po każdej lekcji masz coś, co realnie działa." },
  { tile: "robot",  tone: "violet", kicker: "Mentor pod ręką",   h: "Utknąłeś? Po prostu zapytaj",
    b: "W każdym queście czeka mentor AI: wyjaśni teorię, pokaże kod i odpowie na pytania — dokładnie o tej lekcji, na której właśnie jesteś." },
  { tile: "flame",  tone: "gold",   kicker: "Zostań w grze",     h: "XP, poziomy i codzienna seria",
    b: "Za każdy quest zdobywasz XP i awansujesz przez 10 rang — od Nowicjusza po Władcę Autonomii. Codzienna seria pomaga nie odpuścić." },
];

function Intro({ onDone }) {
  const [i, setI] = useState(0);
  const s = INTRO_SLIDES[i];
  const last = i === INTRO_SLIDES.length - 1;
  return (
    <div className="introwrap">
      <button className="introSkip" onClick={onDone}>Pomiń</button>
      <div key={i} className="introMain viewwrap">
        <div className={"introTile " + s.tone}>
          {s.tile === "mascot" ? <Mascot size={92} /> : <Icon name={s.tile} size={60} />}
        </div>
        <div className="introKicker">{s.kicker}</div>
        <h1 className="introH">{s.h}</h1>
        <p className="introB">{s.b}</p>
      </div>
      <div className="introdots">
        {INTRO_SLIDES.map((_, k) => <span key={k} className={"introdot" + (k === i ? " on" : "")} />)}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {i > 0 && <button className="gbtn g-ghost" style={{ maxWidth: 130 }} onClick={() => setI(i - 1)}>‹ Wstecz</button>}
        <button className={"gbtn " + (last ? "g-gold" : "g-green")} onClick={() => (last ? onDone() : setI(i + 1))}>
          {last ? "Zaczynam! →" : "Dalej →"}
        </button>
      </div>
    </div>
  );
}

function Splash({ onStart }) {
  return (
    <div className="splash">
      <Pic slot="splash" size={132} round={false} radius={26}
           style={{ border: "3px solid var(--green)", boxShadow: "0 0 26px rgba(74,222,128,.35)" }}
           fallback={<div className="mascotglow"><Mascot size={118} /></div>} />
      <div className="logotype">AGENCI<b>·100</b></div>
      <p className="mut" style={{ maxWidth: "26ch" }}>100 questów. Jeden cel: własne agenty AI.</p>
      <div style={{ height: 26 }} />
      <button className="gbtn g-green" style={{ maxWidth: 260 }} onClick={onStart}>Wchodzę →</button>
      <p className="mut" style={{ fontSize: 12 }}>Twój postęp zapisuje się automatycznie</p>
    </div>
  );
}

/* ── EKRAN 2 · BAZA ───────────────────────────────────────────────── */
function Baza({ prog, go, openQuest, showToast }) {
  const { done, settings } = prog;
  const xp = totalXP(done);
  const li = levelInfo(xp);
  const streak = calcStreak(done);
  const next = nextQuest(done);
  const doneIds = Object.keys(done).map(Number);
  const last = doneIds.length ? byId(Math.max(...doneIds)) : null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hrow">
        <div className="avatar" style={{ overflow: "hidden" }}><Pic slot="avatar" size="100%" fallback={<span>K</span>} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="h2" style={{ fontSize: 21 }}>Cześć, Konrad!</div>
          <div className="mut" style={{ fontSize: 13, fontWeight: 500 }}>Miło Cię znów widzieć</div>
        </div>
        <span className="chip fire"><Icon name="flame" size={14} />{streak}</span>
      </div>

      <div className="lvlhero">
        <div className="lvlheroTop">
          <LevelRing li={li} size={82} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyeb" style={{ color: "var(--gold)" }}>Poziom {li.lvl} z 10</div>
            <div className="h1" style={{ fontSize: 22, marginTop: 2 }}>{li.name}</div>
            <div className="mut" style={{ fontSize: 12.5, marginTop: 3 }}>
              {li.lvl < 10 ? <>Do awansu: <b style={{ color: "var(--gold)" }}>{li.nextXp - xp} XP</b></> : <b style={{ color: "var(--gold)" }}>Maksymalny poziom osiągnięty</b>}
            </div>
          </div>
        </div>
        <div className="bar" style={{ marginTop: 14 }}><i style={{ width: (li.frac * 100) + "%" }} /></div>
        <div className="lvlheroFoot">
          <span className="mono">{xp} XP</span>
          <span className="mono mut">{li.lvl < 10 ? li.nextXp + " XP" : "MAX"}</span>
        </div>
      </div>

      {next ? (
        <div className="card elev" style={{ borderColor: "rgba(74,222,128,.55)", padding: 0, overflow: "hidden" }}>
          <div className="dailyBanner"><Pic slot="quest" size="100%" round={false} radius={0} fallback={<DailyArt />} /></div>
          <div style={{ padding: 18 }}>
          <div className="eyeb" style={{ color: "var(--green)" }}>
            Dzisiejszy quest · L{next.id} · rozdział {next.moduleNum}
          </div>
          <div className="h2" style={{ marginTop: 8, fontSize: 20 }}>{next.title}</div>
          <p className="mut" style={{ marginTop: 6, fontSize: 14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {next.task}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
            <span className="chip gold"><Icon name="bolt" size={13} />+{xpFor(next.id)} XP</span>
            {isBoss(next.id) && <span className="chip gold"><Icon name="crown" size={13} />BOSS</span>}
          </div>
          <button className={"gbtn " + (isBoss(next.id) ? "g-gold" : "g-green")} style={{ marginTop: 14 }}
                  onClick={() => openQuest(next.id)}>Graj ▶</button>
          </div>
        </div>
      ) : (
        <div className="card elev" style={{ borderColor: "rgba(251,191,36,.55)", textAlign: "center" }}>
          <Icon name="crown" size={44} style={{ color: "var(--gold)", margin: "0 auto" }} />
          <div className="h2" style={{ marginTop: 6 }}>Kampania ukończona!</div>
          <p className="mut" style={{ marginTop: 6, fontSize: 14 }}>100/100 questów. Władca Autonomii. Czas budować własne agenty poza grą.</p>
        </div>
      )}

      <div>
        <div className="eyeb" style={{ marginBottom: 8 }}>Rozdziały</div>
        <div className="chmini">
          {COURSE.map((m) => {
            const st = chapterState(m, done, settings.freeMode);
            return (
              <button key={m.num} className="card chcard" onClick={() => {
                if (st.st === "locked") showToast({ msg: "🔒 Najpierw ukończ rozdział " + (m.num - 1) });
                else go("mapa", m.num);
              }}>
                <div className="chcardIco">
                  <Pic slot={"r" + m.num} size="100%" round={false} radius={12} fallback={<Icon name={CHAPTER_ICONS[m.num]} size={20} />} />
                </div>
                <div className="eyeb" style={{ marginTop: 8, color: st.st === "done" ? "var(--green)" : st.st === "locked" ? "var(--lock)" : "var(--gold)" }}>
                  R{m.num} {st.st === "done" ? "✓" : st.st === "locked" ? "🔒" : ""}
                </div>
                <b style={{ fontFamily: "var(--disp)", fontSize: 12.5, display: "block", marginTop: 4, lineHeight: 1.3 }}>
                  {CHAPTERS[m.num].name}
                </b>
                <div className={"bar thin" + (st.st === "done" ? " " : " ")} style={{ marginTop: 8 }}>
                  <i style={{ width: (st.ok / st.total * 100) + "%", background: st.st === "done" ? "linear-gradient(180deg,#86EFAC,var(--green))" : undefined }} />
                </div>
                <span className="mono mut" style={{ fontSize: 11, marginTop: 6, display: "block" }}>{st.ok}/{st.total}</span>
              </button>
            );
          })}
        </div>
      </div>

      {last && (
        <div>
          <div className="eyeb" style={{ marginBottom: 8 }}>Ostatnia lekcja</div>
          <button className="card lastLesson" onClick={() => openQuest(last.id)}>
            <div className="lastIco"><Icon name="check" size={22} /></div>
            <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
              <div className="mut mono" style={{ fontSize: 11 }}>L{last.id} · rozdział {last.moduleNum} · zaliczona</div>
              <b style={{ fontFamily: "var(--disp)", fontSize: 15, display: "block", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{last.title}</b>
              <span className="grnlink">Powtórz lekcję →</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

/* ── EKRAN 3 · ROZDZIAŁY ──────────────────────────────────────────── */
function Rozdzialy({ prog, go, showToast }) {
  const { done, settings } = prog;
  const W = 340, xs = [170, 264, 170, 76], stepY = 134, top = 86;
  const items = COURSE.map((m, i) => ({ m, st: chapterState(m, done, settings.freeMode), x: xs[i % 4], y: top + i * stepY }));
  const H = top + (COURSE.length - 1) * stepY + 130;
  return (
    <div>
      <div style={{ marginBottom: 2 }}>
        <div className="h1">Mapa wyprawy</div>
        <p className="mut" style={{ marginTop: 4, fontSize: 14 }}>9 rozdziałów · 100 questów — dotknij rozdziału, by wejść</p>
      </div>

      <div className="pathwrap" style={{ height: H }}>
        <svg className="pathsvg" viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none">
          {items.slice(0, -1).map((it, i) => {
            const q = items[i + 1];
            const walked = it.st.st === "done";
            return (
              <line key={i} x1={it.x} y1={it.y} x2={q.x} y2={q.y}
                stroke={walked ? "var(--green2)" : "var(--stroke)"}
                strokeWidth={walked ? 7 : 6}
                strokeDasharray={walked ? "none" : "0.5 15"}
                strokeLinecap="round" opacity={walked ? 0.85 : 1} />
            );
          })}
          {items.map((it, i) => (i % 2 === 1 ?
            <text key={"s" + i} x={it.x > 170 ? 40 : 300} y={it.y + 4} fontSize="15" fill="var(--stroke)">✦</text> : null))}
        </svg>

        {items.map(({ m, st, x, y }) => {
          const final = m.num === 8;
          const isDone = st.st === "done", isLive = st.st === "live", locked = st.st === "locked";
          const cls = "qnode" + (final ? " boss" : "") + (isDone ? " done" : isLive ? " cur" : locked ? " lockd" : "");
          const glyph = locked ? <Icon name="lock" size={20} />
            : final ? <Icon name="crown" size={30} />
            : <Icon name={CHAPTER_ICONS[m.num]} size={isLive ? 30 : 26} />;
          const accent = isDone ? "var(--green)" : locked ? "var(--lock)" : "var(--gold)";
          return (
            <span key={m.num}>
              {isLive && <span className="qbanner" style={{ left: x, top: y - (final ? 54 : 46) }}>TU JESTEŚ</span>}
              {final && !isDone && !isLive && <span className="qbanner gold" style={{ left: x, top: y - 54 }}><Icon name="crown" size={12} />FINAŁ</span>}
              <button className={cls} style={{ left: x, top: y }}
                      aria-label={"Rozdział " + m.num + ": " + CHAPTERS[m.num].name}
                      onClick={() => {
                        if (locked) showToast({ msg: "🔒 Najpierw ukończ rozdział " + (m.num - 1), action: "Tryb swobodny?", go: "ustawienia" });
                        else go("mapa", m.num);
                      }}>{glyph}</button>
              {(isDone || st.ok > 0) && (
                <span className="xtag" style={{ left: x + 28, top: y - 26, ...(isDone ? { borderColor: "rgba(74,222,128,.5)", color: "var(--green)" } : {}) }}>
                  {isDone ? "✓" : st.ok + "/" + st.total}
                </span>
              )}
              <span className="qlabel chap" style={{ left: x, top: y + (final ? 50 : 46) }}>
                <span className="mono" style={{ fontSize: 9.5, letterSpacing: ".08em", color: accent, display: "block" }}>ROZDZIAŁ {m.num}</span>
                <b style={{ display: "block", fontFamily: "var(--disp)", fontSize: 12.5, lineHeight: 1.2, marginTop: 1, color: (isLive || final || isDone) ? "var(--text)" : "var(--muted)" }}>{CHAPTERS[m.num].name}</b>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ── EKRAN 4 · MAPA QUESTÓW (ścieżka) ─────────────────────────────── */
function MapaQuestow({ modNum, prog, openQuest, goBack, showToast }) {
  const { done, settings } = prog;
  const m = COURSE.find((x) => x.num === modNum);
  const st = chapterState(m, done, settings.freeMode);
  const cur = m.lessons.find((l) => !done[l.id] && unlockedQ(l.id, done, settings.freeMode)) || null;
  const W = 340, xs = [170, 264, 170, 76], stepY = 112, top = 74;
  const pts = m.lessons.map((l, i) => ({ x: xs[i % 4], y: top + i * stepY, l }));
  const H = top + (m.lessons.length - 1) * stepY + 110;
  const shortT = (t) => (t.length > 24 ? t.slice(0, 23) + "…" : t);
  return (
    <div>
      <div className="hrow">
        <button className="backbtn" onClick={goBack} aria-label="Wróć"><Icon name="chevL" size={18} /></button>
        <Pic slot={"r" + modNum} size={42} round={false} radius={13} hideIfEmpty
             style={{ border: "2px solid var(--stroke)", flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 16 }}>Rozdział {m.num} · {CHAPTERS[m.num].name}</b>
          <div className="bar thin grn" style={{ marginTop: 6 }}><i style={{ width: (st.ok / st.total * 100) + "%" }} /></div>
        </div>
        <span className="mono mut" style={{ fontSize: 13, fontWeight: 700 }}>{st.ok}/{st.total}</span>
      </div>

      <div className="pathwrap" style={{ height: H }}>
        <svg className="pathsvg" viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none">
          {pts.slice(0, -1).map((p, i) => {
            const q = pts[i + 1];
            const walked = !!done[p.l.id];
            return (
              <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y}
                stroke={walked ? "var(--green2)" : "var(--stroke)"}
                strokeWidth={walked ? 7 : 6}
                strokeDasharray={walked ? "none" : "0.5 15"}
                strokeLinecap="round" opacity={walked ? 0.85 : 1} />
            );
          })}
          {pts.map((p, i) => (i % 2 === 1 ?
            <text key={"s" + i} x={p.x > 170 ? 40 : 300} y={p.y + 4} fontSize="15" fill="var(--stroke)">✦</text> : null))}
        </svg>

        {pts.map(({ x, y, l }) => {
          const dn = !!done[l.id], boss = isBoss(l.id), curr = cur && cur.id === l.id;
          const unlocked = unlockedQ(l.id, done, settings.freeMode);
          const cls = "qnode" + (boss ? " boss" : "") + (dn ? " done" : curr ? " cur" : !unlocked ? " lockd" : "");
          const glyph = dn ? <Icon name="check" size={boss ? 30 : 24} /> : boss ? <Icon name="crown" size={30} /> : curr ? <Mascot size={42} /> : !unlocked ? <Icon name="lock" size={20} /> : <Icon name="play" size={20} style={{ marginLeft: 3 }} />;
          return (
            <span key={l.id}>
              {curr && !boss && <span className="qbanner" style={{ left: x, top: y - 44 }}>START</span>}
              {boss && !dn && <span className="qbanner gold" style={{ left: x, top: y - 52 }}><Icon name="crown" size={12} />BOSS</span>}
              <button className={cls} style={{ left: x, top: y }}
                      aria-label={"Quest L" + l.id + ": " + l.title}
                      onClick={() => {
                        if (unlocked) openQuest(l.id);
                        else showToast({ msg: "🔒 Najpierw ukończ L" + (l.id - 1), action: "Tryb swobodny?", go: "ustawienia" });
                      }}>{glyph}</button>
              {dn && <span className="xtag" style={{ left: x + 26, top: y - 24 }}>+{xpFor(l.id)}</span>}
              <span className="qlabel" style={{ left: x, top: y + (boss ? 44 : curr ? 40 : 34), color: curr ? "var(--text)" : undefined }}>
                L{l.id}{(curr || boss) ? " · " + shortT(l.title) : ""}
              </span>
            </span>
          );
        })}
      </div>

    </div>
  );
}

/* ── PORADNIK: kod linijka po linijce ─────────────────────────────── */
function CodeLines({ code }) {
  const [open, setOpen] = useState(null);
  const [ok, setOk] = useState(false);
  const full = code.lines.map((x) => x.c).join("\n");
  const copy = async () => {
    try { await navigator.clipboard.writeText(full); setOk(true); setTimeout(() => setOk(false), 1400); }
    catch (e) { /* brak dostępu do schowka */ }
  };
  return (
    <div className="gcode">
      <div className="gchead">
        <span className="gfile">{code.file || (code.lang === "bash" ? "terminal" : "kod")}</span>
        <button className="copybtn" style={{ position: "static" }} onClick={copy}>{ok ? "skopiowano" : "kopiuj całość"}</button>
      </div>
      <div style={{ padding: "6px 0" }}>
        {code.lines.map((ln, i) => {
          const cmt = (ln.c || "").trim().startsWith("#");
          return (
            <div key={i}>
              <button className={"cl" + (cmt ? " cmt" : "") + (ln.x ? " has" : "") + (open === i ? " on" : "")}
                      onClick={() => ln.x && setOpen(open === i ? null : i)}>
                <code>{ln.c === "" ? "\u00A0" : ln.c}</code>
                {ln.x ? <span className="clq">●</span> : null}
              </button>
              {open === i && ln.x && <div className="clx">{inlineParse(ln.x, "cx" + i)}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GuidePlayer({ l, prog, setStep, openMentor }) {
  const g = GUIDES[l.id];
  const total = g ? g.steps.length : 0;
  const doneN = Math.min((prog.guide && prog.guide[l.id]) || 0, total);
  const [viewIdx, setViewIdx] = useState(Math.min(doneN, Math.max(0, total - 1)));
  const swipeX = useRef(null);
  useEffect(() => {
    const dn = Math.min((prog.guide && prog.guide[l.id]) || 0, total);
    setViewIdx(Math.min(dn, Math.max(0, total - 1)));
  }, [l.id]);
  if (!g) {
    return (
      <div className="card" style={{ textAlign: "center" }}>
        <Icon name="book" size={30} style={{ color: "var(--violet)", margin: "0 auto" }} />
        <b style={{ fontFamily: "var(--disp)", fontSize: 14.5, display: "block", marginTop: 4 }}>Poradnik do tego questu w drodze</b>
        <p className="mut" style={{ fontSize: 12.5, marginTop: 4 }}>Rozdział 0 ma już pełne poradniki, kolejne rozdziały dopisujemy. Tutaj poprowadzi Cię Mentor.</p>
        <button className="gbtn g-violet small" style={{ marginTop: 10 }} onClick={openMentor}><Icon name="robot" size={16} />Otwórz Mentora</button>
      </div>
    );
  }
  const finished = doneN >= total;
  const step = g.steps[viewIdx];
  const atFrontier = viewIdx === doneN && !finished;
  const hasHints = step.code && step.code.lines.some((x) => x.x);
  const advance = () => {
    if (viewIdx < total - 1) { if (atFrontier) setStep(l.id, viewIdx + 1); setViewIdx(viewIdx + 1); }
    else if (doneN < total) setStep(l.id, total);
  };
  const prevStep = () => setViewIdx(Math.max(0, viewIdx - 1));
  const onSwDown = (e) => { swipeX.current = e.clientX; };
  const onSwUp = (e) => { if (swipeX.current == null) return; const d = e.clientX - swipeX.current; swipeX.current = null; if (d < -45) advance(); else if (d > 45) prevStep(); };
  return (
    <div className="card elev">
      <div className="gsteph">
        <span className="eyeb" style={{ color: "var(--gold)" }}><Icon name="book" size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />Poradnik · krok {viewIdx + 1}/{total}</span>
        <div className="gdots">
          {g.steps.map((_, i) => (
            <button key={i}
              className={"gdot" + (i < doneN ? " done" : i === doneN && !finished ? " cur" : "")}
              style={{ cursor: i <= doneN ? "pointer" : "default" }}
              aria-label={"Krok " + (i + 1)}
              onClick={() => { if (i <= Math.min(doneN, total - 1)) setViewIdx(i); }} />
          ))}
        </div>
      </div>
      <div className="gstep" key={viewIdx} onPointerDown={onSwDown} onPointerUp={onSwUp}>
        <b style={{ fontFamily: "var(--disp)", fontSize: 16, display: "block", marginTop: 4 }}>{step.t}</b>
        <div style={{ marginTop: 8, fontSize: 14 }}><Markdown text={step.b} /></div>
        {step.code && <CodeLines code={step.code} />}
        {hasHints && (
          <div className="mut" style={{ fontSize: 11.5, marginTop: 6 }}>Stuknij linijkę z zieloną kropką, żeby zobaczyć wyjaśnienie</div>
        )}
      </div>

      <div className="gnav">
        {viewIdx > 0
          ? <button className="gback" onClick={prevStep} aria-label="Poprzedni krok"><Icon name="chevL" size={20} /></button>
          : <span style={{ width: 40 }} />}
        <span className="gnavhint mut">{finished && viewIdx === total - 1 ? "Poradnik ukończony" : (atFrontier ? "Odhacz i przejdź dalej" : "Przesuń palcem lub użyj strzałki")}</span>
        <button className={"gnext" + (finished && viewIdx === total - 1 ? " done" : "")} onClick={advance}
                aria-label={viewIdx < total - 1 ? "Następny krok" : "Zakończ poradnik"}>
          {finished && viewIdx === total - 1 ? <Icon name="check" size={24} /> : <Icon name="arrowR" size={24} />}
        </button>
      </div>
      {finished && (
        <div style={{ marginTop: 10, padding: "10px 12px", borderRadius: 12, border: "2px solid rgba(74,222,128,.45)", background: "rgba(74,222,128,.07)", fontSize: 13 }}>
          <Icon name="check" size={14} style={{ verticalAlign: "-2px", marginRight: 6, color: "var(--green)" }} />Poradnik ukończony — sprawdź warunek zwycięstwa niżej i zalicz quest!
        </div>
      )}
    </div>
  );
}

function Checklist({ l, prog, setCheck }) {
  const items = [
    { k: "Cel lekcji", t: l.title },
    { k: "Zadanie", t: l.task },
    { k: "Zaliczasz, gdy", t: l.done },
  ];
  const saved = Array.isArray(prog.check && prog.check[l.id]) ? prog.check[l.id] : [];
  const checked = new Set(saved);
  const toggle = (i) => {
    const s = new Set(checked);
    s.has(i) ? s.delete(i) : s.add(i);
    setCheck(l.id, [...s].sort((a, b) => a - b));
  };
  const allDone = items.every((_, i) => checked.has(i));
  return (
    <div className="card elev">
      <div className="eyeb" style={{ color: "var(--green)" }}><Icon name="check" size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />Checklista sesji · {checked.size}/{items.length}</div>
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((it, i) => {
          const on = checked.has(i);
          return (
            <button key={i} className={"clitem" + (on ? " on" : "")} onClick={() => toggle(i)} aria-pressed={on}>
              <span className="clbox">{on ? <Icon name="check" size={16} /> : null}</span>
              <span className="clbody">
                <span className="clkicker">{it.k}</span>
                <span className="cltext2">{inlineParse(it.t, "cl" + l.id + "-" + i)}</span>
              </span>
            </button>
          );
        })}
      </div>
      {allDone && <div className="cldone"><Icon name="check" size={13} style={{ verticalAlign: "-2px", marginRight: 6, color: "var(--green)" }} />Wszystko odhaczone — możesz zaliczyć quest.</div>}
    </div>
  );
}

/* ── EKRAN 5/7 · KARTA QUESTU / BOSS ─────────────────────────────── */
function Quest({ lessonId, prog, onComplete, onUncomplete, openMentor, goBack, setNote, setGuideStep, setCheck }) {
  const l = byId(lessonId);
  const boss = isBoss(l.id);
  const dn = !!prog.done[l.id];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="qhead">
        <button className="backbtn" onClick={goBack} aria-label="Wróć"><Icon name="chevL" size={18} /></button>
        <span className="chip mono">L{l.id} · R{l.moduleNum}</span>
        <span style={{ flex: 1 }} />
        {dn ? <span className="ribbon"><Icon name="check" size={13} />ZALICZONY</span> : <span className="chip gold"><Icon name="bolt" size={13} />+{xpFor(l.id)} XP</span>}
      </div>

      {boss && (
        <div className="bossbanner">
          <Pic slot="boss" size={46} round={false} radius={12} hideIfEmpty
               style={{ border: "2px solid rgba(251,191,36,.55)", flexShrink: 0 }} />
          <b style={{ fontFamily: "var(--disp)", fontWeight: 800, fontSize: 15, color: "var(--gold)", flex: 1 }}>
            <Icon name="crown" size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} />BOSS ROZDZIAŁU {l.moduleNum}
          </b>
          <span className="chip gold"><Icon name="bolt" size={13} />+30 XP</span>
        </div>
      )}

      <div>
        <div className="h1" style={{ fontSize: 24 }}>{l.title}</div>
        <span className="chip" style={{ marginTop: 10 }}><Icon name="clock" size={13} />maks. 15 min</span>
      </div>

      <div className="card">
        <div className="eyeb">{boss ? "⚔️ Zadanie bossa" : "🎯 Brief"}</div>
        <div style={{ marginTop: 8, fontSize: 15 }}>{inlineParse(l.task, "t" + l.id)}</div>
      </div>

      <GuidePlayer l={l} prog={prog} setStep={setGuideStep} openMentor={() => openMentor(l.id)} />

      <div className="card winbox">
        <div className="eyeb" style={{ color: "var(--green)" }}>🏆 Warunek zwycięstwa</div>
        <div style={{ marginTop: 8, fontSize: 14.5 }}>{inlineParse(l.done, "w" + l.id)}</div>
      </div>

      <div className="card">
        <div className="eyeb">📝 Notatki</div>
        <textarea className="notes" value={prog.notes[l.id] || ""} placeholder="Twoje wnioski, komendy, linki…"
                  onChange={(e) => setNote(l.id, e.target.value)} />
      </div>

      <Checklist l={l} prog={prog} setCheck={setCheck} />
      <div style={{ height: 52 }} />

      <div className="questbar">
        <button className="gbtn g-violet" style={{ flex: 1 }} onClick={() => openMentor(l.id)}><Icon name="robot" size={17} />Mentor</button>
        {dn ? (
          <button className="gbtn g-ghost" style={{ flex: 1.3 }} onClick={() => onUncomplete(l.id)}>Cofnij zaliczenie</button>
        ) : boss ? (
          <button className="gbtn g-gold" style={{ flex: 1.3 }} onClick={() => onComplete(l.id)}>Pokonaj bossa ⚔️</button>
        ) : (
          <button className="gbtn g-green" style={{ flex: 1.3 }} onClick={() => onComplete(l.id)}>Zalicz quest ✓</button>
        )}
      </div>
    </div>
  );
}

/* ── EKRAN 6 · MENTOR AI ──────────────────────────────────────────── */
function mentorPrompt(l) {
  const m = COURSE.find((x) => x.num === l.moduleNum);
  return [
    'Jesteś Mentorem w grze-kursie "Agenci·100" — Konrad uczy się budować agenty AI z LangChain przez 100 questów (mikrolekcji po maks. 15 minut).',
    "Stack kursu: Python 3.12+, menedżer pakietów uv, LangChain 1.x (create_agent + middleware), LangGraph 1.x, LangSmith, Chroma, FastAPI.",
    "Prowadzisz TERAZ wyłącznie quest L" + l.id + " — \"" + l.title + "\" (Rozdział " + m.num + ": " + m.title + ").",
    "Zadanie questu: " + l.task,
    "Warunek zwycięstwa (kryterium zaliczenia): " + l.done,
    "Zasady: mów po polsku, na ty, zwięźle i konkretnie. Konwencja gry (questy, warunek zwycięstwa) może się lekko przewijać, ale priorytetem jest solidna nauka.",
    "Struktura: (1) teoria w pigułce — krótko, (2) kod krok po kroku w blokach ```python, (3) na końcu sprawdź warunek zwycięstwa pytaniem kontrolnym.",
    "Jeden krok naraz, czekaj na odpowiedź Konrada. Zna podstawy Pythona, LangChain zaczyna od zera. Nie wychodź poza zakres tego questu — o dalsze tematy odsyłaj do kolejnych questów.",
  ].join("\n");
}

function Mentor({ lessonId, goBack }) {
  const l = byId(lessonId);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [ready, setReady] = useState(false);
  const bodyRef = useRef(null);
  const key = "chat:L" + l.id;

  useEffect(() => {
    let alive = true;
    setReady(false); setMsgs([]); setErr(false);
    loadJSON(key, []).then((h) => { if (alive) { setMsgs(h); setReady(true); } });
    return () => { alive = false; };
  }, [lessonId]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, busy, err]);

  const doFetch = useCallback(async (base) => {
    setBusy(true); setErr(false);
    try {
      const res = await fetch("/api/anthropic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: mentorPrompt(l),
          messages: base.map((x) => ({ role: x.role, content: x.content })),
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message || "Błąd API");
      const reply = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
      const full = [...base, { role: "assistant", content: reply || "(pusta odpowiedź — spróbuj ponownie)" }];
      setMsgs(full); saveJSON(key, full);
    } catch (e) {
      setErr(true); saveJSON(key, base);
    } finally { setBusy(false); }
  }, [lessonId]);

  const send = (text) => {
    const clean = text.trim();
    if (!clean || busy) return;
    const base = [...msgs, { role: "user", content: clean }];
    setMsgs(base); setInput("");
    doFetch(base);
  };
  const retry = () => { if (msgs.length && msgs[msgs.length - 1].role === "user") doFetch(msgs); };

  const clearChat = async () => {
    setMsgs([]); setErr(false);
    try { await window.storage.delete(key); } catch (e) { /* nie było czego usuwać */ }
  };

  return (
    <div className="mentor">
      <div className="mhead">
        <button className="backbtn" onClick={goBack} aria-label="Wróć do questu"><Icon name="chevL" size={18} /></button>
        <div className="mava" style={{ overflow: "hidden" }}><Pic slot="mentor" size="100%" fallback={<Mascot size={30} />} /></div>
        <div style={{ flex: 1 }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 16 }}>Mentor</b>
          <div style={{ fontSize: 11.5, color: "var(--green)", fontWeight: 700 }}>● online</div>
        </div>
        {msgs.length > 0 && <button className="mut" style={{ fontSize: 12.5, textDecoration: "underline dotted" }} onClick={clearChat}>wyczyść</button>}
      </div>
      <div className="mstrip">
        <span className="eyeb">Quest L{l.id} · {l.title}</span>
      </div>
      <div className="mbody" ref={bodyRef}>
        {ready && msgs.length === 0 && !busy && (
          <div style={{ margin: "auto", textAlign: "center", maxWidth: "30ch", display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <div className="mava" style={{ width: 64, height: 64, fontSize: 30, overflow: "hidden" }}><Pic slot="mentor" size="100%" fallback={<Mascot size={40} />} /></div>
            <b style={{ fontFamily: "var(--disp)", fontSize: 17 }}>Mentor gotowy do questu</b>
            <p className="mut" style={{ fontSize: 13.5 }}>Wyjaśni teorię, poprowadzi przez kod i sprawdzi warunek zwycięstwa.</p>
            <button className="gbtn g-green" onClick={() => send("Zaczynajmy quest.")}>Zacznij quest ▶</button>
          </div>
        )}
        {msgs.map((mm, i) => (
          <div key={i} className={"bub " + (mm.role === "user" ? "me" : "ai")}>
            {mm.role === "assistant" && <div className="tag">MENTOR</div>}
            <Markdown text={mm.content} />
          </div>
        ))}
        {busy && <div className="typing">mentor pisze…</div>}
        {err && (
          <div className="errcard">
            <b style={{ fontSize: 13.5 }}>📡 Brak połączenia z mentorem</b>
            <button className="gbtn g-ghost small" onClick={retry}>Spróbuj ponownie</button>
          </div>
        )}
      </div>
      <div className="mfoot">
        <input className="minput" value={input} placeholder="Napisz do mentora…"
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(input); } }} />
        <button className="sendbtn" disabled={busy || !input.trim()} onClick={() => send(input)} aria-label="Wyślij"><Icon name="send" size={20} /></button>
      </div>
    </div>
  );
}

/* ── EKRAN 8/9 · OVERLAYE ─────────────────────────────────────────── */
const CONF_COLORS = ["var(--green)", "var(--gold)", "var(--violet)", "var(--fire)"];
function Confetti() {
  return (
    <>
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="conf" style={{
          left: (6 + (i * 29) % 88) + "%",
          background: CONF_COLORS[i % 4],
          animationDelay: (i * 0.05) + "s",
        }} />
      ))}
    </>
  );
}

function RewardPic({ boss }) {
  const imgs = useContext(ImgCtx);
  const src = boss && imgs.boss ? imgs.boss : imgs.reward;
  if (!src) return null;
  return <img className="picimg" src={src} alt="" style={{ width: 116, height: 116, borderRadius: 22, border: "3px solid " + (boss ? "var(--gold)" : "var(--green)") }} />;
}
function LevelPic({ lvl }) {
  const imgs = useContext(ImgCtx);
  if (!imgs.levelup) return <MedalSVG lvl={lvl} />;
  return (
    <div style={{ position: "relative" }}>
      <img className="picimg" src={imgs.levelup} alt="" style={{ width: 116, height: 116, borderRadius: 22, border: "3px solid var(--gold)" }} />
      <span className="chip gold" style={{ position: "absolute", right: -10, bottom: -8, background: "var(--bg)" }}>{lvl}</span>
    </div>
  );
}

function RewardOverlay({ data, onPrimary, onMap }) {
  const { lesson, gain, xpA, liA, streak, boss, lvlUp } = data;
  const [w, setW] = useState(Math.max(0, liA.frac - gain / Math.max(1, liA.nextXp - LEVELS[liA.lvl - 1].xp)) * 100);
  useEffect(() => { const t = setTimeout(() => setW(liA.frac * 100), 80); return () => clearTimeout(t); }, []);
  return (
    <div className="ovl">
      <div className="ovlcard card elev" style={{ padding: 22 }}>
        <Confetti />
        <RewardPic boss={boss} />
        <span className={"chip " + (boss ? "gold" : "grn")}>{boss ? <><Icon name="crown" size={13} />BOSS POKONANY</> : <><Icon name="check" size={13} />QUEST ZALICZONY</>}</span>
        <div className="bigxp">+{gain} XP</div>
        <span className="mono mut" style={{ fontSize: 12.5 }}>L{lesson.id} · {lesson.title}</span>
        <div style={{ width: "100%" }}>
          <div className="bar"><i style={{ width: w + "%" }} /></div>
          <div className="mono" style={{ marginTop: 6, fontSize: 12.5, color: "var(--gold)", fontWeight: 700 }}>{xpA} / {liA.nextXp} XP</div>
        </div>
        <span className="chip fire"><Icon name="flame" size={13} />Seria: {streak} {streak === 1 ? "dzień" : "dni"}</span>
        <button className="gbtn g-green" onClick={onPrimary}>{lvlUp ? "Odbierz awans" : "Następny quest ▶"}</button>
        <button className="gbtn g-ghost small" style={{ width: "100%" }} onClick={onMap}>Wróć na mapę</button>
      </div>
    </div>
  );
}

function LevelUpOverlay({ data, onDone }) {
  const { li, quests, streak, bosses } = data;
  return (
    <div className="ovl">
      <div className="ovlcard card elev" style={{ padding: 24 }}>
        <LevelPic lvl={li.lvl} />
        <span className="eyeb" style={{ color: "var(--gold)" }}>Nowy poziom</span>
        <div className="h1" style={{ fontSize: 24 }}>{li.name}</div>
        <span className="mono mut" style={{ fontSize: 13 }}>Poziom {li.lvl} · {li.xp} XP</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <span className="chip grn"><Icon name="check" size={13} />{quests} questów</span>
          <span className="chip fire"><Icon name="flame" size={13} />seria {streak}</span>
          <span className="chip gold"><Icon name="crown" size={13} />{bosses} boss{bosses === 1 ? "" : "y"}</span>
        </div>
        <button className="gbtn g-gold" onClick={onDone}>Gramy dalej ▶</button>
      </div>
    </div>
  );
}

/* ── EKRAN 10 · PROFIL ────────────────────────────────────────────── */
function Profil({ prog, go }) {
  const { done } = prog;
  const xp = totalXP(done);
  const li = levelInfo(xp);
  const quests = Object.keys(done).length;
  const bosses = [...BOSS_IDS].filter((id) => done[id]).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hrow">
        <div className="avatar" style={{ width: 62, height: 62, fontSize: 24, overflow: "hidden" }}><Pic slot="avatar" size="100%" fallback={<span>K</span>} /></div>
        <div style={{ flex: 1 }}>
          <div className="h2" style={{ fontSize: 21 }}>Konrad</div>
          <div className="mut" style={{ fontSize: 13, fontWeight: 500 }}>Poziom {li.lvl} · {li.name}</div>
        </div>
      </div>
      <div className="card">
        <div className="bar"><i style={{ width: (li.frac * 100) + "%" }} /></div>
        <div className="mono" style={{ marginTop: 8, fontSize: 13, color: "var(--gold)", fontWeight: 700 }}>{xp} / {li.nextXp} XP</div>
      </div>
      <div className="statgrid">
        {[
          ["Questy", quests + "/100", ""],
          ["Seria", calcStreak(done), "flame"],
          ["Rekord serii", maxStreak(done), "flame"],
          ["Bossy", bosses + "/9", "crown"],
        ].map(([lbl, val, ico]) => (
          <div key={lbl} className="card" style={{ padding: 14 }}>
            <div className="eyeb">{lbl}</div>
            <div className="mono" style={{ marginTop: 6, fontSize: 22, fontWeight: 700 }}>{ico ? <Icon name={ico} size={17} style={{ verticalAlign: "-2px", marginRight: 6, color: ico === "crown" ? "var(--gold)" : "var(--fire)" }} /> : null}{val}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="eyeb" style={{ marginBottom: 10 }}>Odznaki rozdziałów</div>
        <div className="badgegrid">
          {BADGES.map((b, i) => {
            const m = COURSE[i];
            const got = m.lessons.every((l) => done[l.id]);
            return (
              <div key={i} className={"card badge" + (got ? "" : " off")}>
                <div className="bico">{got ? <Icon name={CHAPTER_ICONS[i]} size={24} /> : <Icon name="lock" size={20} />}</div>
                <b>{b.n}</b>
                <span>{got ? "Zdobyta!" : "Ukończ rozdział " + i}</span>
              </div>
            );
          })}
        </div>
      </div>
      <button className="card setrow" onClick={() => go("ustawienia")}>
        <Icon name="gear" size={20} style={{ color: "var(--muted)" }} />
        <b style={{ fontFamily: "var(--disp)", fontSize: 15 }}>Ustawienia</b>
        <span style={{ marginLeft: "auto", color: "var(--muted)" }}>›</span>
      </button>
    </div>
  );
}

/* ── EKRAN 11 · USTAWIENIA ────────────────────────────────────────── */
function Toggle({ on, flip }) {
  return (
    <button className={"tgl" + (on ? " on" : "")} onClick={flip} role="switch" aria-checked={on}><i /></button>
  );
}
function Ustawienia({ prog, setSetting, resetAll, goBack, goImgs, goIntro }) {
  const s = prog.settings;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="hrow">
        <button className="backbtn" onClick={goBack} aria-label="Wróć"><Icon name="chevL" size={18} /></button>
        <div className="h1" style={{ fontSize: 23 }}>Ustawienia</div>
      </div>
      <div className="card setrow">
        <div style={{ flex: 1 }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 15 }}>Tryb swobodny</b>
          <div className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>Odblokuj wszystkie questy bez kolejności</div>
        </div>
        <Toggle on={s.freeMode} flip={() => setSetting("freeMode", !s.freeMode)} />
      </div>
      <div className="card setrow">
        <div style={{ flex: 1 }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 15 }}>Dźwięki nagród</b>
          <div className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>Krótki sygnał przy XP i awansach</div>
        </div>
        <Toggle on={s.sounds} flip={() => setSetting("sounds", !s.sounds)} />
      </div>
      <div className="card setrow">
        <div style={{ flex: 1 }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 15 }}>Przypomnienie o serii <span className="chip mono" style={{ padding: "2px 8px", fontSize: 11, marginLeft: 4 }}>19:00</span></b>
          <div className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>Planowane — powiadomienia dojdą w kolejnej wersji</div>
        </div>
        <Toggle on={s.reminder} flip={() => setSetting("reminder", !s.reminder)} />
      </div>
      <button className="card setrow" onClick={goImgs}>
        <Icon name="image" size={20} style={{ color: "var(--violet)" }} />
        <div style={{ flex: 1, textAlign: "left" }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 15 }}>Obrazki</b>
          <div className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>Podmień grafiki w aplikacji na własne</div>
        </div>
        <span style={{ color: "var(--muted)" }}>›</span>
      </button>
      <button className="card setrow" onClick={goIntro}>
        <Icon name="book" size={20} style={{ color: "var(--green)" }} />
        <div style={{ flex: 1, textAlign: "left" }}>
          <b style={{ fontFamily: "var(--disp)", fontSize: 15 }}>Wprowadzenie</b>
          <div className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>Obejrzyj ponownie ekran powitalny</div>
        </div>
        <span style={{ color: "var(--muted)" }}>›</span>
      </button>
      <div className="card" style={{ borderColor: "rgba(248,113,113,.5)" }}>
        <button className="gbtn g-red" onClick={resetAll}>Wyzeruj postępy</button>
        <div className="mut" style={{ fontSize: 12.5, marginTop: 8, textAlign: "center" }}>Rozmowy z mentorem zostaną zachowane</div>
      </div>
      <div className="mono mut" style={{ fontSize: 11.5, textAlign: "center", marginTop: 6 }}>Agenci·100 v2.0 · kurs LangChain</div>
    </div>
  );
}

/* ── EKRAN · OBRAZKI (menedżer slotów) ────────────────────────────── */
function Obrazki({ imgs, setImg, goBack, showToast }) {
  const onFile = async (slot, file) => {
    if (!file) return;
    try { const url = await shrinkImage(file); setImg(slot, url); }
    catch (e) { showToast({ msg: "⚠️ Nie udało się wczytać obrazka" }); }
  };
  const onUrl = (slot) => {
    const u = window.prompt("Wklej adres URL obrazka:");
    if (u && u.trim()) setImg(slot, u.trim());
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="hrow">
        <button className="backbtn" onClick={goBack} aria-label="Wróć"><Icon name="chevL" size={18} /></button>
        <div>
          <div className="h1" style={{ fontSize: 23 }}>Obrazki</div>
          <p className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>Wgraj z telefonu albo wklej URL — podmieniaj, kiedy chcesz</p>
        </div>
      </div>
      {IMG_SLOTS.map((s) => (
        <div key={s.id} className="card slotrow">
          <div className="slotprev">
            <Pic slot={s.id} size="100%" round={false} radius={0} fallback={<span>{s.e}</span>} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontFamily: "var(--disp)", fontSize: 13.5, display: "block", lineHeight: 1.25 }}>{s.n}</b>
            <span className="mut" style={{ fontSize: 11.5 }}>{s.w}</span>
          </div>
          <div className="slotbtns">
            <label className="mini grn" style={{ cursor: "pointer", textAlign: "center" }}>
              Wgraj
              <input className="hidefile" type="file" accept="image/*"
                     onChange={(e) => { onFile(s.id, e.target.files && e.target.files[0]); e.target.value = ""; }} />
            </label>
            <button className="mini" onClick={() => onUrl(s.id)}>URL</button>
            {imgs[s.id] && <button className="mini red" onClick={() => setImg(s.id, null)}>Usuń</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── APLIKACJA ────────────────────────────────────────────────────── */
export default function App() {
  const [view, setView] = useState({ name: "splash" });
  const [prog, setProg] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const [overlay, setOverlay] = useState(null);
  const [toast, setToast] = useState(null);
  const [imgs, setImgs] = useState({});
  const saveTimer = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    loadJSON("postep", DEFAULTS).then((p) => {
      setProg({
        done: p.done || {},
        notes: p.notes || {},
        guide: p.guide || {},
        check: p.check || {},
        settings: { ...DEFAULTS.settings, ...(p.settings || {}) },
      });
      setLoaded(true);
    });
    loadJSON("obrazki", {}).then((im) => setImgs(im || {}));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveJSON("postep", prog), 600);
    return () => clearTimeout(saveTimer.current);
  }, [prog, loaded]);

  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  const showToast = (t) => {
    clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const setNote = (id, text) => setProg((p) => ({ ...p, notes: { ...p.notes, [id]: text } }));
  const setGuideStep = (id, n) => setProg((p) => ({ ...p, guide: { ...p.guide, [id]: n } }));
  const setCheck = (id, n) => setProg((p) => ({ ...p, check: { ...p.check, [id]: n } }));
  const setSetting = (k, v) => setProg((p) => ({ ...p, settings: { ...p.settings, [k]: v } }));
  const finishIntro = () => { setSetting("seenIntro", true); setView({ name: "baza" }); };

  const setImg = async (slot, val) => {
    const nx = { ...imgs };
    if (val) nx[slot] = val; else delete nx[slot];
    const payload = JSON.stringify(nx);
    if (payload.length > 4800000) { showToast({ msg: "📦 Limit miejsca — usuń najpierw któryś obrazek" }); return; }
    setImgs(nx);
    try {
      await window.storage.set("obrazki", payload);
      showToast({ msg: val ? "✅ Obrazek podmieniony" : "🗑️ Obrazek usunięty" });
    } catch (e) {
      showToast({ msg: "⚠️ Nie udało się zapisać obrazka" });
    }
  };

  const completeQuest = (id) => {
    const l = byId(id);
    const xpB = totalXP(prog.done);
    const newDone = { ...prog.done, [id]: new Date().toISOString().slice(0, 10) };
    const xpA = totalXP(newDone);
    const liB = levelInfo(xpB), liA = levelInfo(xpA);
    setProg((p) => ({ ...p, done: newDone }));
    if (prog.settings.sounds) ding("xp");
    setOverlay({
      type: "reward",
      lesson: l, gain: xpFor(id), xpA, liA,
      streak: calcStreak(newDone),
      boss: isBoss(id), lvlUp: liA.lvl > liB.lvl,
      quests: Object.keys(newDone).length,
      bosses: [...BOSS_IDS].filter((b) => newDone[b]).length,
      doneAfter: newDone,
    });
  };
  const uncomplete = (id) => setProg((p) => {
    const done = { ...p.done }; delete done[id];
    return { ...p, done };
  });

  const gotoNext = (doneMap) => {
    const nx = ALL.find((l) => !doneMap[l.id]);
    if (nx) setView({ name: "quest", lessonId: nx.id });
    else setView({ name: "baza" });
  };
  const rewardPrimary = () => {
    if (overlay.lvlUp) {
      if (prog.settings.sounds) ding("level");
      setOverlay({ type: "level", li: overlay.liA, quests: overlay.quests, streak: overlay.streak, bosses: overlay.bosses, doneAfter: overlay.doneAfter });
    } else {
      const d = overlay.doneAfter; setOverlay(null); gotoNext(d);
    }
  };
  const resetAll = async () => {
    if (!window.confirm("Wyzerować wszystkie postępy i notatki? Rozmowy z mentorem zostaną.")) return;
    const empty = { ...DEFAULTS, settings: prog.settings };
    setProg(empty);
    await saveJSON("postep", empty);
    setView({ name: "baza" });
  };

  const openQuest = (id) => setView({ name: "quest", lessonId: id });
  const goMapa = (num) => setView({ name: "mapa", modNum: num });
  const goTab = (id) => setView({ name: id === "mapa" ? "rozdzialy" : id });
  const go = (name, arg) => (name === "mapa" ? goMapa(arg) : setView({ name }));

  const tabActive = view.name === "baza" ? "baza"
    : view.name === "rozdzialy" || view.name === "mapa" ? "mapa"
    : view.name === "profil" || view.name === "ustawienia" || view.name === "obrazki" ? "profil" : "";
  const showTabs = ["baza", "rozdzialy", "mapa", "profil", "ustawienia", "obrazki"].includes(view.name);

  return (
    <ImgCtx.Provider value={imgs}>
      <style>{CSS}</style>
      {view.name === "splash" ? (
        <div className="phone" style={{ padding: 0 }}>
          <Splash onStart={() => setView({ name: prog.settings.seenIntro ? "baza" : "intro" })} />
        </div>
      ) : view.name === "intro" ? (
        <div className="phone" style={{ padding: 0 }}>
          <Intro onDone={finishIntro} />
        </div>
      ) : (
        <div className="phone">
          <div key={view.name + "-" + (view.modNum || 0) + "-" + (view.lessonId || 0)} className="viewwrap">
          {!loaded ? (
            <div className="eyeb" style={{ marginTop: 40, textAlign: "center" }}>Wczytuję postępy…</div>
          ) : view.name === "baza" ? (
            <Baza prog={prog} go={go} openQuest={openQuest} showToast={showToast} />
          ) : view.name === "rozdzialy" ? (
            <Rozdzialy prog={prog} go={go} showToast={showToast} />
          ) : view.name === "mapa" ? (
            <MapaQuestow modNum={view.modNum} prog={prog} openQuest={openQuest}
                         goBack={() => setView({ name: "rozdzialy" })} showToast={showToast} />
          ) : view.name === "quest" ? (
            <Quest lessonId={view.lessonId} prog={prog} onComplete={completeQuest} onUncomplete={uncomplete}
                   openMentor={(id) => setView({ name: "mentor", lessonId: id })}
                   goBack={() => goMapa(byId(view.lessonId).moduleNum)} setNote={setNote} setGuideStep={setGuideStep} setCheck={setCheck} />
          ) : view.name === "profil" ? (
            <Profil prog={prog} go={go} />
          ) : view.name === "ustawienia" ? (
            <Ustawienia prog={prog} setSetting={setSetting} resetAll={resetAll}
                        goBack={() => setView({ name: "profil" })}
                        goImgs={() => setView({ name: "obrazki" })}
                        goIntro={() => setView({ name: "intro" })} />
          ) : view.name === "obrazki" ? (
            <Obrazki imgs={imgs} setImg={setImg} goBack={() => setView({ name: "ustawienia" })} showToast={showToast} />
          ) : null}
          </div>
        </div>
      )}

      {view.name === "mentor" && <Mentor lessonId={view.lessonId} goBack={() => openQuest(view.lessonId)} />}

      {overlay && overlay.type === "reward" && (
        <RewardOverlay data={overlay} onPrimary={rewardPrimary}
                       onMap={() => { const l = overlay.lesson; setOverlay(null); goMapa(l.moduleNum); }} />
      )}
      {overlay && overlay.type === "level" && (
        <LevelUpOverlay data={overlay} onDone={() => { const d = overlay.doneAfter; setOverlay(null); gotoNext(d); }} />
      )}

      <Toast toast={toast} onAction={() => { const g = toast.go; setToast(null); if (g) setView({ name: g }); }} />
      {view.name === "mapa" && loaded && (() => {
        const m = COURSE.find((x) => x.num === view.modNum);
        const cur = m && m.lessons.find((l) => !prog.done[l.id] && unlockedQ(l.id, prog.done, prog.settings.freeMode));
        return cur ? (
          <div className="playbar">
            <button className={"gbtn " + (isBoss(cur.id) ? "g-gold" : "g-green")} onClick={() => openQuest(cur.id)}>Graj: L{cur.id} ▶</button>
          </div>
        ) : null;
      })()}
      {showTabs && loaded && <TabBar active={tabActive} go={goTab} />}
    </ImgCtx.Provider>
  );
}
