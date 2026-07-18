# AI & RAG Engineering: Master Study Guide

This living document serves as your personal reference manual for everything we cover on your path to mastering LLM theory, mathematics, fine-tuning, and RAG systems.

---

## Table of Contents
1. [Module 1: Foundations of Representation](#module-1-foundations-of-representation)
   - [1.1 High-Dimensional Coordinate Spaces (Embeddings)](#11-high-dimensional-coordinate-spaces-embeddings)
   - [1.2 Measuring Similarity (Cosine Similarity)](#12-measuring-similarity-cosine-similarity)
   - [1.3 Tokenization (The Portal to Math)](#13-tokenization-the-portal-to-math)
2. [Module 2: The Core Transformer Engine (Architecture & Math)](#module-2-the-core-transformer-engine-architecture-math) *[Pending]*
3. [Module 3: Pre-Training & Generation (Inference)](#module-3-pre-training-generation-inference) *[Pending]*
4. [Module 4: Model Adaptation & Fine-Tuning](#module-4-model-adaptation-fine-tuning) *[Pending]*
5. [Module 5: RAG & Vector Database Architectures](#module-5-rag-vector-database-architectures) *[Pending]*
6. [Module 6: Evaluations & Guardrails](#module-6-evaluations-guardrails) *[Pending]*

---

## Module 1: Foundations of Representation

### 1.1 High-Dimensional Coordinate Spaces (Embeddings)
To process natural language, a computer must translate words or sentences into a format it can compute: numbers.

#### The Intuition & Analogy
Imagine organizing a grocery store:
* **1D Shelf (1 Coordinate)**: Sorting products solely by price. Items close in price sit near each other, but we lose all context of what the item actually is (e.g., a chocolate bar and a bottle of bleach might both cost $2).
* **2D Grid (2 Coordinates)**: Sorting products by price ($x$-axis) and healthiness ($y$-axis). Now, fresh organic apples and chocolate bars split apart.
* **1536D Grid (1536 Coordinates)**: Modern LLMs use spaces with thousands of dimensions (e.g., $1536$ for OpenAI's `text-embedding-3-small` or $3072$ for larger models). Each axis represents a hidden, abstract semantic feature (e.g., "sweetness", "urgency", "historical context", "grammatical tense").

#### Mathematical Vector Representation
A single word or sentence is represented as a **Vector** $\mathbf{v}$ in a high-dimensional space $\mathbb{R}^d$:

$$\mathbf{v} = [x_1, x_2, x_3, \dots, x_d]^T$$

Where:
* $d$ is the number of dimensions.
* $x_i$ represents the coordinate value along dimension $i$.

> [!NOTE]
> **Jargon Buster: Vectors, Dimensions, and Transpose ($^T$)**
>
> * **Vector ($\mathbf{v}$)**: A package of numbers. Like a patient profile sheet `["Navin", "Kumar", 25]` or video game character stats `[18, 12, 5]`. We write vector letters in bold (like $\mathbf{v}$) or ($\vec{v}$) to show they contain multiple numbers.
> * **Dimensions ($d$ & $x_i$)**: The blank slots on the template. For AI, we typically use **$1536$ dimensions** (slots). This number is a "sweet spot" (hyperparameter) chosen by engineers to balance detail (like megapixels in a photo) and computer speed. The AI automatically invents what each slot represents during training.
> * **Real Numbers ($\mathbb{R}^d$)**: The double-struck $\mathbb{R}$ stands for **Real Numbers** (any decimal number, like $3.14$ or $-0.5$). The $^d$ is the number of slots (dimensions). So, $\mathbf{v} \in \mathbb{R}^d$ means the vector $\mathbf{v}$ is a package of decimal coordinates living in a $d$-dimensional space.
> * **Transpose ($^T$)**: In math, vectors are officially written standing up as a vertical column. The little $^T$ at the top right tells you: *"I wrote this flat on a single line to save space, but in your mind, stand it up vertically."*


---

### 1.2 Measuring Similarity (Cosine Similarity)
Once words or sentences are plotted as vectors in this high-dimensional space, we can mathematically calculate how "similar" they are in meaning by measuring the angle between their vectors.

#### Mathematical Formulation
Given two vectors $\mathbf{a}$ and $\mathbf{b}$, their **Cosine Similarity** ($\text{sim}(\mathbf{a}, \mathbf{b})$) is defined as the cosine of the angle $\theta$ between them:

$$\text{sim}(\mathbf{a}, \mathbf{b}) = \cos(\theta) = \frac{\mathbf{a} \cdot \mathbf{b}}{\|\mathbf{a}\| \|\mathbf{b}\|}$$

Where:
* $\mathbf{a} \cdot \mathbf{b} = \sum_{i=1}^{d} a_i b_i$ is the **dot product** of the vectors.
* $\|\mathbf{a}\| = \sqrt{\sum_{i=1}^{d} a_i^2}$ is the **magnitude** (length) of vector $\mathbf{a}$.

> [!NOTE]
> **Jargon Buster: The "BIG E" ($\sum$)**
>
> This symbol is **Sigma**, and it simply means **"Summation"** (adding things up). 
> Think of it like a `for` loop in programming that adds items to a running total:
> * $\sum$: "Start adding."
> * Bottom ($i=1$): "Start the loop at item index 1."
> * Top ($d$): "Stop the loop at item index $d$."
> * Right side ($a_i b_i$): "At each step, multiply item $a_i$ by item $b_i$ and add it to the total."

> [!NOTE]
> **Jargon Buster: Magnitude ($\|\mathbf{a}\|$) as a Ruler**
>
> * **What it is**: The double-bar brackets $\|\mathbf{a}\|$ represent the straight-line **length (magnitude)** of vector $\mathbf{a}$.
> * **The Ruler Recipe**: Since a computer doesn't have a physical ruler, it calculates length by squaring each coordinate value, adding them all up, and taking the square root: $\|\mathbf{a}\| = \sqrt{\sum_{i=1}^{d} a_i^2}$.
> * **Why we calculate it**: The computer is blind to human language. It only sees raw lists of coordinates. By calculating the lengths of the vectors and dividing by them, the computer can ignore differences in sentence length (the "flashlight brightness") and mathematically discover if two vectors are pointing in the same direction.

> [!NOTE]
> **Jargon Buster: Cosine ($\cos(\theta)$) as a Translator**
>
> In AI, we measure the angle $\theta$ between two semantic vector directions in space. Cosine ($\cos$) is a mathematical translator that turns that angle into a clean score between $-1.0$ and $1.0$:
> * **$0^\circ$ angle** (pointing in the exact same direction / same meaning) $\rightarrow$ $\cos(0^\circ) = 1.0$ (100% similar).
> * **$90^\circ$ angle** (orthogonal / completely unrelated) $\rightarrow$ $\cos(90^\circ) = 0.0$ (0% similarity).
> * **$180^\circ$ angle** (opposite directions / polar opposites) $\rightarrow$ $\cos(180^\circ) = -1.0$ (opposite meaning).
>
> **The Flashlight Analogy (Why we divide by $\|\mathbf{a}\| \|\mathbf{b}\|$):**
> Imagine shining flashlights in a dark room. 
> * Pointing at the same spot is $0^\circ$ (aligned). Pointing at the ceiling vs. wall is $90^\circ$ (unrelated). Pointing in opposite directions is $180^\circ$ (opposites).
> * If you have a tiny penlight (short sentence) and your friend has a giant, ultra-bright searchlight (long sentence), the raw overlap brightness (the dot product $\mathbf{a} \cdot \mathbf{b}$) is massive. 
> * To find out if you are pointing in the same direction, we must **ignore the brightness (size)** of the flashlights. Dividing by the magnitudes $\|\mathbf{a}\|$ and $\|\mathbf{b}\|$ neutralizes the brightness/length, leaving only the physical angle between the flashlight tubes.
>
> *(Note: We don't use Sine ($\sin$) at all for text similarity. It is only used later in Module 2 for positional encoding, so you can ignore it for now!)*

#### Range of Values
* **$\cos(\theta) = 1.0$ (Angle is $0^\circ$)**: The vectors point in the exact same direction. The sentences are semantically highly similar (e.g., *"I love filter coffee"* vs. *"Filter coffee is my favorite drink"*).
* **$\cos(\theta) = 0.0$ (Angle is $90^\circ$)**: The vectors are orthogonal. There is no semantic relationship between the inputs.
* **$\cos(\theta) = -1.0$ (Angle is $180^\circ$)**: The vectors point in opposite directions. The sentences represent polar opposites.

#### Worked Examples: Calculating Cosine Similarity
To see how these similarity scores are mathematically resolved, we use a baseline vector $\mathbf{a} = [3, 4]^T$ (whose length is $\|\mathbf{a}\| = \sqrt{3^2 + 4^2} = 5$).

* **Case 1: Same Direction ($0^\circ$ angle)**
  Let $\mathbf{b} = [6, 8]^T$ (pointing in the same direction, twice as long).
  1. Length of $\mathbf{b}$: $\|\mathbf{b}\| = \sqrt{6^2 + 8^2} = 10$.
  2. Dot Product: $\mathbf{a} \cdot \mathbf{b} = (3 \times 6) + (4 \times 8) = 18 + 32 = 50$.
  3. Similarity: $\text{sim}(\mathbf{a}, \mathbf{b}) = \frac{50}{5 \times 10} = \frac{50}{50} = \mathbf{1.0}$.

* **Case 2: Perpendicular ($90^\circ$ angle / Unrelated)**
  Let $\mathbf{b} = [-4, 3]^T$ (pointing at a right angle to $\mathbf{a}$).
  1. Length of $\mathbf{b}$: $\|\mathbf{b}\| = \sqrt{(-4)^2 + 3^2} = 5$.
  2. Dot Product: $\mathbf{a} \cdot \mathbf{b} = (3 \times -4) + (4 \times 3) = -12 + 12 = 0$.
  3. Similarity: $\text{sim}(\mathbf{a}, \mathbf{b}) = \frac{0}{5 \times 5} = \frac{0}{25} = \mathbf{0.0}$.

* **Case 3: Opposite Direction ($180^\circ$ angle)**
  Let $\mathbf{b} = [-3, -4]^T$ (pointing in the exact opposite direction).
  1. Length of $\mathbf{b}$: $\|\mathbf{b}\| = \sqrt{(-3)^2 + (-4)^2} = 5$.
  2. Dot Product: $\mathbf{a} \cdot \mathbf{b} = (3 \times -3) + (4 \times -4) = -9 - 16 = -25$.
  3. Similarity: $\text{sim}(\mathbf{a}, \mathbf{b}) = \frac{-25}{5 \times 5} = \frac{-25}{25} = \mathbf{-1.0}$.

> [!IMPORTANT]
> **Systems Note: SQL vs. Vector Databases**
>
> Although we can mathematically calculate Cosine Similarity in a normal SQL database using raw queries, it creates a massive performance bottleneck as data grows:
> * **SQL Database (Table Scan)**: Compares your query vector against *every single row* one-by-one. If you have 1,000,000 items, it runs the Cosine formula 1,000,000 times, taking seconds or minutes.
> * **Vector Database (Neighborhood Search)**: Pre-organizes vectors into "neighborhood" indexes (like HNSW). Instead of scanning everything, it zooms straight into the nearest neighborhood, calculating similarity for only a tiny fraction of items. This drops search time to under 5 milliseconds.

> [!IMPORTANT]
> **Systems Note: Rules of Vector Comparison**
>
> When comparing vectors in AI and RAG pipelines, two strict mathematical rules apply:
> * **Pairwise Comparison**: Similarity calculations (like Cosine Similarity) are strictly *pairwise* (comparing two vectors at a time). To find matches across a database of 1,000,000 items, the computer compares the query vector against each item vector individually.
> * **Dimension Matching**: You can only calculate similarity between vectors that have the *exact same number of dimensions* ($d$). If Vector $\mathbf{a}$ has 4 dimensions and Vector $\mathbf{b}$ has 3 dimensions, the math breaks. Therefore, all vectors in a database must be generated by the exact same embedding model.

> [!TIP]
> **Real-World Context: RAG (Retrieval-Augmented Generation)**
>
> Why do we perform this vector math in a real chatbot?
> * **The Problem**: A model like GPT-4 does not know your private business files (like the **Thangam Stores** return policy).
> * **The Process**: 
>   1. You ask: *"What is the return policy of Thangam Stores?"* (Your question is turned into a **Query Vector** $\mathbf{q}$).
>   2. The system runs a Cosine Similarity calculation comparing $\mathbf{q}$ to the vectors of all 10,000 sentences in your store manual.
>   3. It finds the sentence with the highest similarity score (e.g., `0.98` for: *"Customers can return items within 30 days"*).
>   4. The system retrieves that specific sentence and hands it to the chatbot, so it can write a perfect, accurate response for the customer.
>
> **What is RAG? (The "Car" Analogy)**
> RAG is not a single tool; it is the name of the **entire pipeline** (the whole car):
> * **BPE Tokenizer**: The **Tires** (how the system physically reads and slices up text).
> * **Embedding Model**: The **Engine** (converts text slices into 1536-dimensional coordinate vectors).
> * **Vector Database**: The **Garage** (where we store and index those coordinate vectors).
> * **LLM (like GPT-4)**: The **Driver** (the intelligence that reads the final retrieved text and writes an answer).
>
> **BPE's Role in the RAG Lifecycle**
> The BPE Tokenizer acts as the translator at the entry doors of both phases:
> * **Ingestion Phase (Saving)**: $\text{Store Manual} \xrightarrow{\textbf{BPE Tokenizer}} \text{Token IDs} \rightarrow \text{Embedding} \rightarrow \text{Vector DB}$.
> * **Querying Phase (Retrieving)**: $\text{User Query} \xrightarrow{\textbf{BPE Tokenizer}} \text{Token IDs} \rightarrow \text{Query Vector} \rightarrow \text{Similarity Search}$.

> [!TIP]
> **RAG Architecture Details**
>
> * **Conversation Memory vs. Similarity Search**: The chatbot does *not* run Cosine Similarity between your consecutive prompts to remember the conversation flow. Instead, it appends your conversation history into a single text block (the context window). Similarity search is used *only* to query the external vector database (RAG).
> * **Sentence Length vs. Vector Dimensions**: The number of words in a sentence has **zero effect** on the number of dimensions in the final vector. Whether you embed a 1-word prompt or a 500-word paragraph, both result in a vector of the **exact same dimensions** (e.g., 1536). The model maps each token to a 1536-dimensional vector, then mathematically averages (pools) them into one single 1536-dimensional vector representing the entire sentence.

> [!NOTE]
> **Raw LLM vs. RAG (The "Open Book Exam" Analogy)**
>
> * **Raw LLM (No RAG)**: Like a genius student who has read every public library book in the world (trained on the public internet). It knows general facts, but it has never seen your private store inventory, customer invoices, or private company files (like the **Thangam Stores** return policy).
> * **Why we build RAG**: Instead of trying to retrain the giant LLM on private data (which is extremely expensive and slow), RAG turns the task into an **Open Book Exam**. When the user asks a question, the retrieval pipeline searches your private files, extracts the exact relevant sentences, and hands them to the LLM. The LLM reads the document we handed to it and writes a perfect, accurate response.

---

### 1.3 Tokenization (The Portal to Math)
Tokenization is the translation layer that sits between raw human string characters and the continuous high-dimensional vector space.

#### The Intuition & Analogy (The LEGO Analogy)
Instead of having a custom pre-molded plastic piece for every object in the universe (Word-level), and instead of building everything out of microscopic plastic molecules (Character-level), we use **LEGO bricks** (Subword tokens).
* A subword tokenizer has a fixed set of "bricks" (usually between 32,000 and 100,000 distinct subwords).
* Common words get their own individual brick (e.g., `"the"`, `"coffee"`).
* Rare words or words with suffixes/prefixes are broken down into smaller pieces (e.g., `"unhappiness"` $\rightarrow$ `["un", "happi", "ness"]`).
* Typos are split into pieces the tokenizer already knows instead of crashing the system.

#### Byte-Pair Encoding (BPE) Algorithm
1. **Initialize**: Collect a large training corpus and represent every word as a sequence of individual characters.
2. **Count Pairs**: Count the frequency of all adjacent character pairs.
3. **Merge**: Merge the most frequent pair to create a new token.
4. **Repeat**: Repeat the count-and-merge process until the vocabulary reaches size $V$.

> [!WARNING]
> **Jargon Buster: BPE & Tokenizer Gotchas**
>
> * **BPE (Byte-Pair Encoding)**: An algorithm that builds a vocabulary of subwords by starting with single bytes/letters, finding the most frequent adjacent pairs in a training text (e.g., `t` + `h` $\rightarrow$ `th`), and merging them. This repeats until a target vocabulary size $V$ is reached.
> * **The Number Gotcha**: BPE splits numbers based on statistical frequency, not mathematical value. For example, sequential serial numbers `98274` and `98275` might be tokenized as `["98", "27", "4"]` and `["982", "75"]`. Because their token pieces have zero overlap, their final vectors point in completely different directions in the vector database.
> * **The Leading Space Gotcha**: Words at the start of a sentence vs. the middle (e.g., `"coffee"` vs. `" coffee"`) are treated as completely different tokens with different IDs (e.g., `2034` vs. `19280`), creating slightly different coordinate lookups.
> * **System Implication**: Numerical typos (e.g., searching `98275` instead of `98274`) or manual space cleaning can completely shift vector coordinates and break search matching. Developers must enforce identical tokenization settings, spellcheck numbers, or use exact SQL filters for keys.

#### The Integer Mapping & Embedding Lookup Matrix
Every token in the vocabulary is assigned a unique integer index (Token ID). 

$$\text{"I love filter coffee"} \xrightarrow{\text{Tokenization}} \text{["I", " love", " filter", " coffee"]} \xrightarrow{\text{Mapping}} [40, 2391, 10248, 19280]$$

Inside the model, an **Embedding Lookup Matrix ($E$)** of size $V \times d$ stores the weights:

$$E \in \mathbb{R}^{V \times d}$$

When the model receives Token ID $i$, it performs a lookup to extract the row corresponding to that ID:

$$\mathbf{x}_i = E[i] \in \mathbb{R}^d$$

This vector $\mathbf{x}_i$ is the actual input that gets fed into the neural network.

---

## Module 2: The Core Transformer Engine (Architecture & Math)
*[Pending - Next Lesson]*

---

## Module 3: Pre-Training & Generation (Inference)
*[Pending]*

---

## Module 4: Model Adaptation & Fine-Tuning
*[Pending]*

---

## Module 5: RAG & Vector Database Architectures
*[Pending]*

---

## Module 6: Evaluations & Guardrails
*[Pending]*
