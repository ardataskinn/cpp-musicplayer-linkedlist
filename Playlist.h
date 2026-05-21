#ifndef PLAYLIST_H
#define PLAYLIST_H

#include <cstddef>
#include <string>
#include <vector>

struct Song {
    int id;
    std::string title;
    std::string artist;
    int duration;
};

class Playlist {
public:
    Playlist();
    explicit Playlist(const std::vector<Song>& songs);
    Playlist(const Playlist& other);
    Playlist(Playlist&& other) noexcept;

    ~Playlist();

    Playlist& operator=(const Playlist& other);
    Playlist& operator=(Playlist&& other) noexcept;

    Playlist& operator+=(const Song& song);
    Playlist& operator+=(const Playlist& other);
    Playlist& operator-=(int songId);

    void insertAt(std::size_t index, const Song& song);
    void deleteAt(std::size_t index);

    void operator!();

    Playlist operator+(const Playlist& other) const;

    Song& operator[](std::size_t index);
    const Song& operator[](std::size_t index) const;

    int operator()() const;

    bool operator==(const Playlist& other) const;
    bool operator!=(const Playlist& other) const;
    bool operator<(const Playlist& other) const;
    bool operator>(const Playlist& other) const;
    bool operator<=(const Playlist& other) const;
    bool operator>=(const Playlist& other) const;

    std::size_t getSize() const;
    int getPlaylistId() const;

    static int getActivePlaylistCount();
    static int getNextPlaylistId();

private:
    struct Node {
        Song data;
        Node* next;
    };

    Node* head;
    Node* tail;
    std::size_t size;
    int playlistId;

    static int nextPlaylistId;
    static int activePlaylistCount;

    void clearNodes();
    void copyNodesFrom(const Playlist& other);
    Node* nodeAt(std::size_t index) const;
    void appendSong(const Song& song);
    void resetToEmpty();
};

#endif
