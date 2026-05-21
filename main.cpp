#include "Playlist.h"

#include <iostream>
#include <vector>

static void printPlaylist(const Playlist& playlist, const std::string& label) {
    std::cout << "\n[" << label << "] ID=" << playlist.getPlaylistId()
              << " | Boyut=" << playlist.getSize()
              << " | ToplamSure=" << playlist() << " sn\n";

    for (std::size_t i = 0; i < playlist.getSize(); ++i) {
        const Song& s = playlist[i];
        std::cout << "  " << i << ") [" << s.id << "] " << s.title << " - "
                  << s.artist << " (" << s.duration << " sn)\n";
    }
}

int main() {
    std::cout << "=== Calma Listesi Yoneticisi Demo ===\n";
    std::cout << "Aktif playlist sayisi (baslangic): "
              << Playlist::getActivePlaylistCount() << "\n";

    std::vector<Song> seed = {
        {1, "Bohemian Rhapsody", "Queen", 355},
        {2, "Stairway to Heaven", "Led Zeppelin", 482},
        {3, "Hotel California", "Eagles", 391},
    };

    Playlist klasik(seed);
    printPlaylist(klasik, "Klasik Rock");

    Playlist rock;
    rock += Song{4, "Smells Like Teen Spirit", "Nirvana", 301};
    rock += Song{5, "Sweet Child O Mine", "Guns N Roses", 356};
    printPlaylist(rock, "Rock");

    Playlist birlesik = klasik + rock;
    printPlaylist(birlesik, "Fermuar Birlesim (klasik + rock)");

    klasik.insertAt(1, Song{6, "Imagine", "John Lennon", 183});
    printPlaylist(klasik, "insertAt sonrasi");

    klasik -= 2;
    printPlaylist(klasik, "ID=2 silindikten sonra (-=)");

    klasik.deleteAt(0);
    printPlaylist(klasik, "deleteAt(0) sonrasi");

    Playlist kopya = klasik;
    printPlaylist(kopya, "Derin Kopya");

    Playlist ters = klasik;
    !ters;
    printPlaylist(ters, "Ters Cevrilmis (!)");

    std::cout << "\nKarsilastirma:\n";
    std::cout << "  klasik == kopya (icerik farkli): " << (klasik == kopya ? "evet" : "hayir") << "\n";
    std::cout << "  klasik < rock (sure): " << (klasik < rock ? "evet" : "hayir") << "\n";
    std::cout << "  klasik() = " << klasik() << " sn, rock() = " << rock() << " sn\n";

    Playlist atamaTest;
    atamaTest = klasik;
    std::cout << "\nAtama sonrasi playlist ID degismedi mi: "
              << "hedef ID=" << atamaTest.getPlaylistId()
              << " (beklenen: atamaTest'in eski ID'si korunur)\n";

    {
        Playlist gecici = rock;
        Playlist tasinan = std::move(gecici);
        printPlaylist(tasinan, "Move Constructor");
        std::cout << "  Tasinan kaynak boyut: " << gecici.getSize() << "\n";
    }

    std::cout << "\nAktif playlist sayisi (son): "
              << Playlist::getActivePlaylistCount() << "\n";
    std::cout << "Sonraki atanacak playlist ID: "
              << Playlist::getNextPlaylistId() << "\n";

    return 0;
}
