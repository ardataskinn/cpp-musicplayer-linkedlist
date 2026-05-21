#include "Playlist.h"

#include <stdexcept>
#include <utility>

int Playlist::nextPlaylistId = 1;
int Playlist::activePlaylistCount = 0;

Playlist::Playlist()
    : head(nullptr), tail(nullptr), size(0), playlistId(nextPlaylistId++) {
    ++activePlaylistCount;
}

Playlist::Playlist(const std::vector<Song>& songs)
    : Playlist() {
    for (const Song& song : songs) {
        appendSong(song);
    }
}

Playlist::Playlist(const Playlist& other)
    : head(nullptr), tail(nullptr), size(0), playlistId(nextPlaylistId++) {
    ++activePlaylistCount;
    copyNodesFrom(other);
}

Playlist::Playlist(Playlist&& other) noexcept
    : head(other.head),
      tail(other.tail),
      size(other.size),
      playlistId(nextPlaylistId++) {
    ++activePlaylistCount;
    other.resetToEmpty();
}

Playlist::~Playlist() {
    clearNodes();
    --activePlaylistCount;
}

Playlist& Playlist::operator=(const Playlist& other) {
    if (this != &other) {
        clearNodes();
        copyNodesFrom(other);
    }
    return *this;
}

Playlist& Playlist::operator=(Playlist&& other) noexcept {
    if (this != &other) {
        clearNodes();
        head = other.head;
        tail = other.tail;
        size = other.size;
        other.resetToEmpty();
    }
    return *this;
}

Playlist& Playlist::operator+=(const Song& song) {
    appendSong(song);
    return *this;
}

Playlist& Playlist::operator+=(const Playlist& other) {
    for (std::size_t i = 0; i < other.size; ++i) {
        appendSong(other[i]);
    }
    return *this;
}

Playlist& Playlist::operator-=(int songId) {
    Node* current = head;
    Node* previous = nullptr;

    while (current != nullptr) {
        if (current->data.id == songId) {
            if (previous == nullptr) {
                head = current->next;
            } else {
                previous->next = current->next;
            }

            if (current == tail) {
                tail = previous;
            }

            delete current;
            --size;
            break;
        }

        previous = current;
        current = current->next;
    }

    return *this;
}

void Playlist::insertAt(std::size_t index, const Song& song) {
    if (index > size) {
        throw std::out_of_range("insertAt: index out of range");
    }

    if (index == size) {
        appendSong(song);
        return;
    }

    Node* newNode = new Node{song, nullptr};
    if (index == 0) {
        newNode->next = head;
        head = newNode;
        if (size == 0) {
            tail = newNode;
        }
    } else {
        Node* before = nodeAt(index - 1);
        newNode->next = before->next;
        before->next = newNode;
    }

    ++size;
}

void Playlist::deleteAt(std::size_t index) {
    if (index >= size) {
        throw std::out_of_range("deleteAt: index out of range");
    }

    Node* toDelete = nullptr;

    if (index == 0) {
        toDelete = head;
        head = head->next;
        if (size == 1) {
            tail = nullptr;
        }
    } else {
        Node* before = nodeAt(index - 1);
        toDelete = before->next;
        before->next = toDelete->next;
        if (toDelete == tail) {
            tail = before;
        }
    }

    delete toDelete;
    --size;
}

void Playlist::operator!() {
    if (head == nullptr || head->next == nullptr) {
        return;
    }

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
}

Playlist Playlist::operator+(const Playlist& other) const {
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
}

Song& Playlist::operator[](std::size_t index) {
    return const_cast<Song&>(static_cast<const Playlist&>(*this)[index]);
}

const Song& Playlist::operator[](std::size_t index) const {
    Node* node = nodeAt(index);
    if (node == nullptr) {
        throw std::out_of_range("operator[]: index out of range");
    }
    return node->data;
}

int Playlist::operator()() const {
    int totalDuration = 0;
    Node* current = head;
    while (current != nullptr) {
        totalDuration += current->data.duration;
        current = current->next;
    }
    return totalDuration;
}

bool Playlist::operator==(const Playlist& other) const {
    if (size != other.size) {
        return false;
    }

    Node* a = head;
    Node* b = other.head;

    while (a != nullptr && b != nullptr) {
        if (a->data.id != b->data.id || a->data.title != b->data.title ||
            a->data.artist != b->data.artist || a->data.duration != b->data.duration) {
            return false;
        }
        a = a->next;
        b = b->next;
    }

    return true;
}

bool Playlist::operator!=(const Playlist& other) const {
    return !(*this == other);
}

bool Playlist::operator<(const Playlist& other) const {
    return (*this)() < other();
}

bool Playlist::operator>(const Playlist& other) const {
    return (*this)() > other();
}

bool Playlist::operator<=(const Playlist& other) const {
    return (*this)() <= other();
}

bool Playlist::operator>=(const Playlist& other) const {
    return (*this)() >= other();
}

std::size_t Playlist::getSize() const {
    return size;
}

int Playlist::getPlaylistId() const {
    return playlistId;
}

int Playlist::getActivePlaylistCount() {
    return activePlaylistCount;
}

int Playlist::getNextPlaylistId() {
    return nextPlaylistId;
}

void Playlist::clearNodes() {
    Node* current = head;
    while (current != nullptr) {
        Node* nextNode = current->next;
        delete current;
        current = nextNode;
    }
    head = nullptr;
    tail = nullptr;
    size = 0;
}

void Playlist::copyNodesFrom(const Playlist& other) {
    Node* current = other.head;
    while (current != nullptr) {
        appendSong(current->data);
        current = current->next;
    }
}

Playlist::Node* Playlist::nodeAt(std::size_t index) const {
    if (index >= size) {
        return nullptr;
    }

    Node* current = head;
    for (std::size_t i = 0; i < index; ++i) {
        current = current->next;
    }
    return current;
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
}

void Playlist::resetToEmpty() {
    head = nullptr;
    tail = nullptr;
    size = 0;
}
