# Speed of counting

Counting the lists of 19 languages takes about 14 hours, and `enwiki` takes 3 of them, so every new rule of counting waits for a long recount.

Profile the generator on real dumps with several jobs: which part of the time goes to decompression, parsing of JSON, removal of repeated text, and splitting into words.

## Compiled binary

`bun build --compile --aot` of Bun 1.5 compiles the code to machine code in advance; the option is experimental.
In a trial on samples of 40 MB, the result was the same, and the time was 14% shorter for English, 9% for Russian, and 7% for Japanese.

Not checked: whole dumps, several jobs with worker threads, and Linux.
