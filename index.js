const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.rxq0qzb.mongodb.net/?retryWrites=true&w=majority`;
const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
});

async function run() {
  try {
   
    // await client.connect();
    console.log("Connected to MongoDB");

    const roommateCollection = client.db("roommateDB").collection("findRoommate");

    
    app.post("/find", async (req, res) => {
      try {
        const newListing = { ...req.body, likes: 0, createdAt: new Date() };
        const result = await roommateCollection.insertOne(newListing);
        res.json(result);
      } catch (e) {
        res.status(500).json({ error: "Failed to create listing" });
      }
    });

   
    app.get("/find", async (req, res) => {
      try {
        const listings = await roommateCollection
          .find()
          .sort({ createdAt: -1 })
          .toArray();
        res.json(listings);
      } catch (e) {
        res.status(500).json({ error: "Failed to fetch listings" });
      }
    });

    
    app.get("/find/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const listing = await roommateCollection.findOne({ _id: new ObjectId(id) });
        if (!listing) return res.status(404).json({ error: "Listing not found" });
        res.json(listing);
      } catch {
        res.status(400).json({ error: "Invalid ID" });
      }
    });

    
    app.put("/find/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const updateData = req.body;
        if (updateData._id) delete updateData._id;

        const result = await roommateCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updateData }
        );

        if (result.matchedCount === 0) {
          return res.status(404).json({ error: "Listing not found" });
        }

        res.json({ success: true, updatedCount: result.modifiedCount });
      } catch (e) {
        console.error("Update error:", e);
        res.status(500).json({ error: "Update failed" });
      }
    });

    
    app.delete("/find/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await roommateCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0) {
          return res.status(404).json({ error: "Listing not found" });
        }
        res.json({ message: "Deleted successfully" });
      } catch {
        res.status(400).json({ error: "Delete failed" });
      }
    });

   
    app.patch("/find/:id/like", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await roommateCollection.findOneAndUpdate(
          { _id: new ObjectId(id) },
          { $inc: { likes: 1 } },
          { returnDocument: "after" }
        );
        res.json({ likes: result.value.likes });
      } catch {
        res.status(400).json({ error: "Like failed" });
      }
    });

  } finally {
    // You can optionally close the client connection when done
    // await client.close();
  }
}

run().catch(console.error);


app.get("/", (req, res) => {
  res.send("Roommate Finder is live");
});


app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
