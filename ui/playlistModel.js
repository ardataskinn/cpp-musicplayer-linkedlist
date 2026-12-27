/** Tarayıcıda C++ Playlist davranışının JS karşılığı (STL yok, bağlı liste) */
class Playlist {
  static nextPlaylistId = 1;
  static activePlaylistCount = 0;

  constructor(songs = null) {
    this.head = null;
    this.tail = null;
    this.size = 0;
    this.playlistId = Playlist.nextPlaylistId++;
    Playlist.activePlaylistCount++;

    if (Array.isArray(songs)) {
      for (const song of songs) this.appendSong(song);
    }
  }

  static getActiveCount() {
    return Playlist.activePlaylistCount;
  }

  static getNextId() {
    return Playlist.nextPlaylistId;
  }

  clone() {
    const copy = new Playlist();
    copy.copyNodesFrom(this);
    return copy;
  }

  moveFrom(other) {
    this.clearNodes();
    this.head = other.head;
    this.tail = other.tail;
    this.size = other.size;
    other.resetToEmpty();
    return this;
  }

  assignFrom(other) {
    if (this === other) return this;
    this.clearNodes();
    this.copyNodesFrom(other);
    return this;
  }

  appendSong(song) {
    const node = { data: { ...song }, next: null };
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
  }

  addSong(song) {
    this.appendSong(song);
    return this;
  }

  addPlaylist(other) {
    for (let i = 0; i < other.size; i++) {
      this.appendSong(other.getAt(i));
    }
    return this;
  }

  removeById(songId) {
    let current = this.head;
    let previous = null;
    while (current) {
      if (current.data.id === songId) {
        if (!previous) this.head = current.next;
        else previous.next = current.next;
        if (current === this.tail) this.tail = previous;
        this.size--;
        break;
      }
      previous = current;
      current = current.next;
    }
    return this;
  }

  insertAt(index, song) {
    if (index > this.size) throw new RangeError("insertAt: index out of range");
    if (index === this.size) {
      this.appendSong(song);
      return;
    }
    const node = { data: { ...song }, next: null };
    if (index === 0) {
      node.next = this.head;
      this.head = node;
      if (this.size === 0) this.tail = node;
    } else {
      const before = this.nodeAt(index - 1);
      node.next = before.next;
      before.next = node;
    }
    this.size++;
  }

  deleteAt(index) {
    if (index >= this.size) throw new RangeError("deleteAt: index out of range");
    let toDelete;
    if (index === 0) {
      toDelete = this.head;
      this.head = this.head.next;
      if (this.size === 1) this.tail = null;
    } else {
      const before = this.nodeAt(index - 1);
      toDelete = before.next;
      before.next = toDelete.next;
      if (toDelete === this.tail) this.tail = before;
    }
    this.size--;
  }

  reverse() {
    if (!this.head || !this.head.next) return;
    let previous = null;
    let current = this.head;
    this.tail = this.head;
    while (current) {
      const nextNode = current.next;
      current.next = previous;
      previous = current;
      current = nextNode;
    }
    this.head = previous;
  }

  zipperMerge(other) {
    const merged = new Playlist();
    let a = this.head;
    let b = other.head;
    while (a || b) {
      if (a) {
        merged.appendSong(a.data);
        a = a.next;
      }
      if (b) {
        merged.appendSong(b.data);
        b = b.next;
      }
    }
    return merged;
  }

  getAt(index) {
    const node = this.nodeAt(index);
    if (!node) throw new RangeError("operator[]: index out of range");
    return { ...node.data };
  }

  totalDuration() {
    let total = 0;
    let current = this.head;
    while (current) {
      total += current.data.duration;
      current = current.next;
    }
    return total;
  }

  equals(other) {
    if (this.size !== other.size) return false;
    let a = this.head;
    let b = other.head;
    while (a && b) {
      const x = a.data;
      const y = b.data;
      if (
        x.id !== y.id ||
        x.title !== y.title ||
        x.artist !== y.artist ||
        x.duration !== y.duration
      ) {
        return false;
      }
      a = a.next;
      b = b.next;
    }
    return true;
  }

  compareDuration(other) {
    const mine = this.totalDuration();
    const theirs = other.totalDuration();
    if (mine < theirs) return -1;
    if (mine > theirs) return 1;
    return 0;
  }

  toArray() {
    const songs = [];
    let current = this.head;
    while (current) {
      songs.push({ ...current.data });
      current = current.next;
    }
    return songs;
  }

  copyNodesFrom(other) {
    let current = other.head;
    while (current) {
      this.appendSong(current.data);
      current = current.next;
    }
  }

  nodeAt(index) {
    if (index >= this.size) return null;
    let current = this.head;
    for (let i = 0; i < index; i++) current = current.next;
    return current;
  }

  clearNodes() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }

  resetToEmpty() {
    this.clearNodes();
  }

  destroy() {
    this.clearNodes();
    Playlist.activePlaylistCount--;
  }
}
