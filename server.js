const express = require("express");
const app = express();
const PORT = process.env.port || 3000;
app.use(express.json());
let products = [
    {id: 1, name: "Keyword", price: 2400},
    {id: 2, name: "Mouse", price: 899},
];
let nextId = 3;

function getId(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <=0) {
        res.status(400).json({error: "Product id must be a positive integer"});
        return null;
    }
    return id;
}

function validateProduct(body) {
    if(!body || typeof body !== "object" || Array.isArray(body)) {
        return "Return body must be a JSON object";
    }

    if (typeof body.name !== "string" || body.name.trim() === "") {
        return "name must be a non-empty string";
    }

    if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0) {
        return "price must be a non-negative number";
    }

    return null;
}

app.get("/", (req, res) => {
    res.json({message: "Products API is running "});
});

app.get("/api/products", (req, res) => {
    res.status(200).json(products);
})

app.get("/api/products/:id", (req, res) => {
    const id = getId(req, res);
    if (!id) {
        return;
    }

    const product = products.find((item) => item.id === id);;
    if (!product) {
        return res.status(404).json({error: "Product not found"});
    }

    return res.status(200).json(product);
});

app.post("/api/products", (req, res) => {
  const validationError = validateProduct(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const product = {
    id: nextId++,
    name: req.body.name.trim(),
    price: req.body.price,
  };

  products.push(product);

  return res.status(201).json(product);
});

app.put("/api/products/:id", (req, res) => {
  const id = getId(req, res);
  if (id === null) return;

  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const validationError = validateProduct(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  products[index] = {
    id,
    name: req.body.name.trim(),
    price: req.body.price,
  };

  return res.status(200).json(products[index]);
});

app.delete("/api/products/:id", (req, res) => {
  const id = getId(req, res);
  if (id === null) return;

  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  products.splice(index, 1);

  return res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use((err, req, res, next) => {
    console.error(err);

    const statusCode = err.status || err.statusCode || 500;

    res.status(statusCode).json({
        error: statusCode >= 500 ? "Internal server error" : err.message, });
    });

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });