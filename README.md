# Plattenzeit
Musik-Zeitstrahl-Spiel für mehrere Handys: Song hören und an die richtige Stelle im eigenen Zeitstrahl legen.

Alleine spielbar (3 Leben, mit Ziel oder unendlich) oder mit bis zu 12 Personen, an einem Handy oder jeder mit eigenem.

Songs aus einer Liste bekannter Hits oder aus dem ganzen Spotify-Katalog (mit Bekanntheits- und Jahresabgleich über MusicBrainz), nach Jahrzehnt und Genre wählbar. Wer das Erscheinungsjahr exakt tippt, bekommt eine Münze.

## Einrichten (nur der Spielleiter, Spotify Premium nötig)
1. Auf https://developer.spotify.com/dashboard eine App mit „Web API“ anlegen.
2. Als Redirect-URI die Adresse eintragen, die auf der Startseite angezeigt wird.
3. Client-ID auf der Startseite eingeben und verbinden.

Hinweis: Spotifys Entwickler-Richtlinie untersagt Spiele, der Zugang kann gesperrt werden.

Fremdcode: peerjs (MIT), qrcode-generator (MIT).
