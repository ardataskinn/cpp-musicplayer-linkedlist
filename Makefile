CXX = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -pedantic

TARGET = playlist_yoneticisi
SRCS = main.cpp Playlist.cpp

all: $(TARGET)

$(TARGET): $(SRCS) Playlist.h
	$(CXX) $(CXXFLAGS) -o $(TARGET) $(SRCS)

run: $(TARGET)
	./$(TARGET)

ui:
	@echo "Arayüz: http://localhost:8765/ui/"
	@cd "$(CURDIR)" && python3 -m http.server 8765

clean:
	rm -f $(TARGET)

.PHONY: all run ui clean
