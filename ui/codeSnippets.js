/** C++ kaynak parçaları — Playlist.cpp / Playlist.h ile senkron */
const CODE_SNIPPETS = {
  defaultCtor: {
    title: "Default Constructor",
    file: "Playlist.cpp",
    code: `Playlist::Playlist()
    : head(nullptr), tail(nullptr), size(0), playlistId(nextPlaylistId++) {
    ++activePlaylistCount;
}`,
  },
  vectorCtor: {
    title: "Vector Constructor",
    file: "Playlist.cpp",
    code: `Playlist::Playlist(const std::vector<Song>& songs)
    : Playlist() {
    for (const Song& song : songs) {
        appendSong(song);
    }
}`,
  },
  copyCtor: {
    title: "Copy Constructor (derin kopya)",
    file: "Playlist.cpp",
    code: `Playlist::Playlist(const Playlist& other)
    : head(nullptr), tail(nullptr), size(0), playlistId(nextPlaylistId++) {
    ++activePlaylistCount;
    copyNodesFrom(other);
}`,
  },
  moveCtor: {
    title: "Move Constructor",
    file: "Playlist.cpp",
    code: `Playlist::Playlist(Playlist&& other) noexcept
    : head(other.head), tail(other.tail), size(other.size),
      playlistId(nextPlaylistId++) {
    ++activePlaylistCount;
    other.resetToEmpty();
}`,
  },
  destructor: {
    title: "Destructor",
    file: "Playlist.cpp",
    code: `Playlist::~Playlist() {
    clearNodes();
    --activePlaylistCount;
}`,
  },
  copyAssign: {
    title: "Copy Assignment (=)",
    file: "Playlist.cpp",
    code: `Playlist& Playlist::operator=(const Playlist& other) {
    if (this != &other) {          // self-assignment kontrolü
        clearNodes();
        copyNodesFrom(other);      // playlistId DEĞİŞMEZ
    }
    return *this;
}`,
  },
  moveAssign: {
    title: "Move Assignment (=)",
    file: "Playlist.cpp",
    code: `Playlist& Playlist::operator=(Playlist&& other) noexcept {
    if (this != &other) {
        clearNodes();
        head = other.head;
        tail = other.tail;
        size = other.size;
        other.resetToEmpty();      // playlistId yine korunur
    }
    return *this;
}`,
  },
  appendSong: {
    title: "operator+= (tek şarkı)",
    file: "Playlist.cpp",
    code: `Playlist& Playlist::operator+=(const Song& song) {
    appendSong(song);
    return *this;
}

void Playlist::appendSong(const Song& song) {
    Node* newNode = new Node{song, nullptr};
    if (head == nullptr) {
        head = newNode;
        tail = newNode;
    } else {
        tail->next = newNode;
        tail = newNode;
    }
    ++size;
}`,
  },
  appendPlaylist: {
    title: "operator+= (tüm liste)",
    file: "Playlist.cpp",
    code: `Playlist& Playlist::operator+=(const Playlist& other) {
    for (std::size_t i = 0; i < other.size; ++i) {
        appendSong(other[i]);
    }
    return *this;
}`,
  },
  removeById: {
    title: "operator-= (ID ile sil)",
    file: "Playlist.cpp",
    code: `Playlist& Playlist::operator-=(int songId) {
    Node* current = head;
    Node* previous = nullptr;
    while (current != nullptr) {
        if (current->data.id == songId) {
            if (previous == nullptr) head = current->next;
            else previous->next = current->next;
            if (current == tail) tail = previous;
            delete current;
            --size;
            break;
        }
        previous = current;
        current = current->next;
    }
    return *this;
}`,
  },
  insertAt: {
    title: "insertAt",
    file: "Playlist.cpp",
    code: `void Playlist::insertAt(std::size_t index, const Song& song) {
    if (index > size) throw std::out_of_range(...);
    if (index == size) { appendSong(song); return; }
    Node* newNode = new Node{song, nullptr};
    if (index == 0) {
        newNode->next = head;
        head = newNode;
        if (size == 0) tail = newNode;
    } else {
        Node* before = nodeAt(index - 1);
        newNode->next = before->next;
        before->next = newNode;
    }
    ++size;
}`,
  },
  deleteAt: {
    title: "deleteAt",
    file: "Playlist.cpp",
    code: `void Playlist::deleteAt(std::size_t index) {
    if (index >= size) throw std::out_of_range(...);
    // index==0: head güncelle; aksi halde nodeAt(index-1) üzerinden sil
    delete toDelete;
    --size;
}`,
  },
  reverse: {
    title: "operator! (ters çevir)",
    file: "Playlist.cpp",
    code: `void Playlist::operator!() {
    if (head == nullptr || head->next == nullptr) return;
    Node* previous = nullptr;
    Node* current = head;
    tail = head;
    while (current != nullptr) {
        Node* nextNode = current->next;
        current->next = previous;
        previous = current;
        current = nextNode;
    }
    head = previous;
}`,
  },
  zipper: {
    title: "operator+ (fermuar birleşim)",
    file: "Playlist.cpp",
    code: `Playlist Playlist::operator+(const Playlist& other) const {
    Playlist merged;
    Node* first = head;
    Node* second = other.head;
    while (first != nullptr || second != nullptr) {
        if (first != nullptr) {
            merged.appendSong(first->data);
            first = first->next;
        }
        if (second != nullptr) {
            merged.appendSong(second->data);
            second = second->next;
        }
    }
    return merged;
}`,
  },
  indexAccess: {
    title: "operator[] (indeks erişimi)",
    file: "Playlist.cpp",
    code: `const Song& Playlist::operator[](std::size_t index) const {
    Node* node = nodeAt(index);
    if (node == nullptr)
        throw std::out_of_range("operator[]: index out of range");
    return node->data;
}`,
  },
  totalDuration: {
    title: "operator() (toplam süre)",
    file: "Playlist.cpp",
    code: `int Playlist::operator()() const {
    int totalDuration = 0;
    Node* current = head;
    while (current != nullptr) {
        totalDuration += current->data.duration;
        current = current->next;
    }
    return totalDuration;
}`,
  },
  equals: {
    title: "operator== (içerik karşılaştırma)",
    file: "Playlist.cpp",
    code: `bool Playlist::operator==(const Playlist& other) const {
    if (size != other.size) return false;
    Node* a = head;
    Node* b = other.head;
    while (a != nullptr && b != nullptr) {
        if (a->data.id != b->data.id || a->data.title != b->data.title ||
            a->data.artist != b->data.artist ||
            a->data.duration != b->data.duration)
            return false;
        a = a->next;
        b = b->next;
    }
    return true;
}`,
  },
  durationCompare: {
    title: "operator< > <= >= (süre karşılaştırma)",
    file: "Playlist.cpp",
    code: `bool Playlist::operator<(const Playlist& other) const {
    return (*this)() < other();
}
bool Playlist::operator>(const Playlist& other) const {
    return (*this)() > other();
}
// <= ve >= benzer şekilde operator() kullanır`,
  },
  nodeStructure: {
    title: "Bağlı liste düğümü (private)",
    file: "Playlist.h",
    code: `struct Node {
    Song data;
    Node* next;
};

Node* head;
Node* tail;
std::size_t size;
int playlistId;

static int nextPlaylistId;
static int activePlaylistCount;`,
  },
  clearNodes: {
    title: "clearNodes (yardımcı)",
    file: "Playlist.cpp",
    code: `void Playlist::clearNodes() {
    Node* current = head;
    while (current != nullptr) {
        Node* nextNode = current->next;
        delete current;
        current = nextNode;
    }
    head = nullptr;
    tail = nullptr;
    size = 0;
}`,
  },
};
