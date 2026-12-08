# Steam-Systemanforderungen · Windows

Geprüft wurden Kapitel 1–3 bei 1280 × 720. Die Untergrenze ist das bisher bestätigte Gerät. Für ältere Intel-Grafikchips, 8 GB RAM, höhere Auflösungen und spätere Kapitel steht der Gerätetest aus. Die vierfache CPU-Drosselung lässt sich keinem bestimmten älteren Prozessor zuordnen. [Messwerte und Bildvergleiche](../pruefung/IF_schwache_pcs_bericht.md)

## Deutsch

| | Mindestanforderungen | Empfohlen für 720p mit vollen Wettereffekten |
|---|---|---|
| Betriebssystem | Windows 11, 64 Bit | Windows 11, 64 Bit |
| Prozessor | AMD Ryzen 7 5700U oder vergleichbar | AMD Ryzen 7 5700U oder schneller |
| Arbeitsspeicher | 16 GB RAM | 16 GB RAM |
| Grafik | Integrierte AMD Radeon Graphics des 5700U oder vergleichbar, mit funktionierendem WebGL-Treiber | AMD Radeon Graphics des 5700U oder schneller, mit Hardwarebeschleunigung |
| DirectX / OpenGL | DirectX 11 über ANGLE, WebGL erforderlich | DirectX 11 über ANGLE, WebGL mit Hardwarebeschleunigung |
| Speicherplatz | 1 GB verfügbarer Speicherplatz | 1 GB verfügbarer Speicherplatz |
| Netzwerk | Internetverbindung für Online-Koop | Internetverbindung für Online-Koop |

Solo und lokaler Koop funktionieren offline. Bei vollen Wettereffekten lag die mittlere Bildzeit in allen neun Szenen bei 16,7 ms. Das höchste 95. Perzentil lag bei 16,9 ms.

## English

| | Minimum requirements | Recommended for 720p with full weather effects |
|---|---|---|
| OS | Windows 11, 64-bit | Windows 11, 64-bit |
| Processor | AMD Ryzen 7 5700U or equivalent | AMD Ryzen 7 5700U or faster |
| Memory | 16 GB RAM | 16 GB RAM |
| Graphics | Integrated AMD Radeon Graphics as found in the 5700U or equivalent, with a working WebGL driver | AMD Radeon Graphics as found in the 5700U or faster, with hardware acceleration |
| DirectX / OpenGL | DirectX 11 via ANGLE, WebGL required | DirectX 11 via ANGLE, hardware-accelerated WebGL |
| Storage | 1 GB available space | 1 GB available space |
| Network | Internet connection for online co-op | Internet connection for online co-op |

Single-player and local co-op work offline. With full weather effects, all nine scenes averaged 16.7 ms per frame. The highest 95th percentile was 16.9 ms. The tested baseline covers chapters 1–3 at 1280 × 720. Older Intel graphics, 8 GB systems, higher resolutions and later chapters still need hardware testing.

## Speicherbasis / Storage basis

Der Produktionsbuild enthält **152.720.112 Byte**. Die entpackte Windows-x64-Laufzeit von Electron 45.6.1 umfasst **375.112.891 Byte**. Zusammen sind das **503.4 MiB**. 1 GB lässt Platz für den Desktop-Wrapper, Steam-Bibliotheken und Spielstände. Die endgültige Installationsgröße lässt sich am gepackten Steam-Depot nachmessen.

The production build and the unpacked Electron runtime together occupy **503.4 MiB**. The 1 GB allowance includes room for the desktop wrapper, Steam libraries and saves. The final installed size depends on the packaged depot.
