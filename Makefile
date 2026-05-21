CXX = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -pedantic

TARGET = playlist_yoneticisi
SRCS = main.cpp Playlist.cpp

all: $(TARGET)

$(TARGET): $(SRCS) Playlist.h
	$(CXX) $(CXXFLAGS) -o $(TARGET) $(SRCS)

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET)

.PHONY: all run clean
