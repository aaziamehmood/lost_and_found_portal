const express = require("express");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();
const upload = require("../middleware/upload");
// use SMS instead of WhatsApp
const { sendNewItemAlert } = require("../services/smsService");


// GET /api/items/my -> user's items
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const items = await Item.find({ owner: req.user.id }).sort({
      createdAt: -1,
    })
    .populate("owner", "name email");


    res.json(items);
  } catch (err) {
    console.error("Get my items error:", err);
    res.status(500).json({ message: "Server error while fetching items" });
  }
});


// GET /api/items -> all lost & found items (for BrowseItems)
router.get("/", async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 })
    .populate("owner", "name email");
    res.json(items);
  } catch (err) {
    console.error("Get all items error:", err);
    res.status(500).json({ message: "Server error while fetching items" });
  }
});


// GET /api/items/:id -> single item (also send currentUserId)
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // include currentUserId so frontend can compare with item.owner
    const response = {
      ...item.toObject(),
      currentUserId: req.user.id,
      isAdmin: req.user.role === "admin",
    };

    res.json(response);
  } catch (err) {
    console.error("Get item by id error:", err);
    res.status(500).json({ message: "Server error while fetching item" });
  }
});


// POST /api/items/lost (with image)
router.post(
  "/lost",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const { title, category, location, date, description, whatsapp } = req.body;

      if (!title || !location || !date || !whatsapp) {
        return res
          .status(400)
          .json({ message: "Title, location, date and WhatsApp are required" });
      }

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

      const item = await Item.create({
        title,
        category: category || "other",
        type: "lost",
        location,
        date,
        description: description || "",
        whatsapp,              // treated as phone number for SMS
        owner: req.user.id,
        imageUrl,
        // status: "open",
      });

      res.status(201).json(item);
    } catch (err) {
      console.error("Create lost item error:", err);
      res
        .status(500)
        .json({ message: "Server error while creating lost item" });
    }
  }
);


// POST /api/items/found (with image)
router.post(
  "/found",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const { title, category, location, date, description, whatsapp } = req.body;

      if (!title || !location || !date || !whatsapp) {
        return res
          .status(400)
          .json({ message: "Title, location, date and WhatsApp are required" });
      }

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

      const foundItem = await Item.create({
        title,
        category: category || "other",
        type: "found",
        location,
        date,
        description: description || "",
        whatsapp,              // phone number for SMS
        owner: req.user.id,
        imageUrl,
        // status: "open",
      });

      // ---------- notify matching lost-item owners via SMS ----------
      try {
        // 1) get open lost items with same category
        const lostCandidates = await Item.find({
          type: "lost",
          status: "open",
          category: foundItem.category,
        });

        const foundTitle = foundItem.title.toLowerCase();

        // 2) very simple title match: share at least one word
        const matches = lostCandidates.filter((lost) => {
          const words = lost.title.toLowerCase().split(/\s+/);
          return words.some((w) => w && foundTitle.includes(w));
        });

        // 3) send SMS notification to each matched lost owner
        for (const lost of matches) {
          if (!lost.whatsapp) continue; // field holds phone number

          const text =
            `Possible match for your lost item "${lost.title}": ` +
            `"${foundItem.title}" found at ${foundItem.location} on ${foundItem.date}. ` +
            `Open the Lost & Found portal to check details.`;

          await sendNewItemAlert(lost.whatsapp, text);
        }
      } catch (notifyErr) {
        console.error("Error while trying to notify lost owners:", notifyErr);
        // don't fail main request on notification errors
      }
      // --------------------------------------------------------------

      res.status(201).json(foundItem);
    } catch (err) {
      console.error("Create found item error:", err);
      res
        .status(500)
        .json({ message: "Server error while creating found item" });
    }
  }
);


// PATCH /api/items/:id/status -> update status
router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["open", "matched", "returned"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Only owner of lost OR admin
    if (
      item.type === "lost" &&
      item.owner.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not allowed to update this lost item" });
    }

    if (item.type === "found" && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admin can update found item status" });
    }

    // RULE: can only mark as matched if already returned
    if (status === "matched" && item.status !== "returned") {
      return res
        .status(400)
        .json({ message: "Item must be returned before marking as matched" });
    }

    item.status = status;
    await item.save();

    res.json({
      ...item.toObject(),
      currentUserId: req.user.id,
      isAdmin: req.user.role === "admin",
    });
  } catch (err) {
    console.error("Update item status error:", err);
    res
      .status(500)
      .json({ message: "Server error while updating item status" });
  }
});


// DELETE /api/items/:id -> admin can delete any item
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admin can delete items" });
    }

    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    console.error("Delete item error:", err);
    res
      .status(500)
      .json({ message: "Server error while deleting item" });
  }
});


// PATCH /api/items/:id/approve -> admin approves item
router.patch("/:id/approve", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can approve items" });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    item.status = "open";    // approved and visible
    await item.save();

    res.json(item);
  } catch (err) {
    console.error("Approve item error:", err);
    res.status(500).json({ message: "Server error while approving item" });
  }
});


module.exports = router;
