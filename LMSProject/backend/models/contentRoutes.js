// DELETE content
router.delete('/:id', async (req, res) => {
    await Content.findByIdAndDelete(req.params.id);
    res.json({ message: "Content Deleted" });
});

// UPDATE content (Edit)
router.put('/:id', async (req, res) => {
    const updatedContent = await Content.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedContent);
});