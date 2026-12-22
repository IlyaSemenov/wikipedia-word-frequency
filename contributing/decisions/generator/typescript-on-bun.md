# TypeScript on Bun

Most of the work of the generator is to split text into words by the rules of any language, including languages without spaces.
It is written in TypeScript and runs on Bun, which has `Intl.Segmenter` built in.

What it gives:

- Words of Chinese, Japanese, and other languages without spaces, and words with combining marks, without a dependency.
- Tests, type checks, and the command run with one tool and no build.

What it costs:

- Many users of the lists work with Python and are less likely to read or extend TypeScript.
- There is no bzip2 decompressor in the runtime, so the generator needs the `bzip2` command.

The alternatives:

- Python has bzip2 in its standard library and the larger ecosystem of language tools.
  But its `\w` does not match combining marks, which breaks words of Devanagari and other scripts, and the ICU segmenter needs PyICU, which PyPI distributes only as source.
  The speed does not decide: on English text, the segmenter in Bun is about as fast as a simple regular expression in Python.
- Node.js has the same segmenter.
  Bun was faster in our comparison, by about a fifth on English and two fifths on Maithili, on samples of 21 and 12 million characters.

Revisit the choice if the generator needs language tools that exist only in Python, such as lemmatizers.
