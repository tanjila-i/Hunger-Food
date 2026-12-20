import fs from "fs";
import mongoose from "mongoose";
import Food from "../models/Food.js";
import cloudinary from "../configs/cloudinary.js";
import errorHandler from "../utils/errorHandler.js";

// Helper to safely delete local Multer temp file
const removeLocalFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// 1. CREATE FOOD (Admin)
export const createFood = async (req, res, next) => {
  try {
    const {
      name,
      category,
      price,
      rating,
      prepTime,
      badge,
      badgeColor,
      description,
      isAvailable,
    } = req.body;

    // Validate required fields before uploading to Cloudinary
    if (!name || !category || price === undefined || !description) {
      removeLocalFile(req.file?.path);
      return next(
        errorHandler(
          400,
          "Name, category, price, and description are required",
        ),
      );
    }

    if (!req.file) {
      return next(errorHandler(400, "Food image is required"));
    }

    // Upload image to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(req.file.path, {
      folder: "hunger_food/foods",
      resource_type: "image",
    });

    // Remove temporary local file
    removeLocalFile(req.file.path);

    const food = await Food.create({
      name: name.trim(),
      category,
      price: Number(price),
      ...(rating !== undefined && { rating: Number(rating) }),
      ...(prepTime && { prepTime: prepTime.trim() }),
      ...(badge !== undefined && { badge: badge.trim() }),
      ...(badgeColor && { badgeColor: badgeColor.trim() }),
      description: description.trim(),
      isAvailable:
        isAvailable !== undefined
          ? isAvailable === "true" || isAvailable === true
          : true,
      image: {
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Food item created successfully",
      food,
    });
  } catch (error) {
    removeLocalFile(req.file?.path);
    console.error("Error in createFood:", error);
    next(errorHandler(500, error.message || "Failed to create food item"));
  }
};

// 2. GET ALL FOODS (Public — supports category, availability, search, sort & pagination)
export const getAllFoods = async (req, res, next) => {
  try {
    const {
      category,
      search,
      isAvailable,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (category && category !== "All") {
      query.category = category;
    }

    if (isAvailable !== undefined) {
      query.isAvailable = isAvailable === "true";
    }

    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
        { badge: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Sorting options
    let sortOption = { createdAt: -1 };
    if (sort === "price-asc") sortOption = { price: 1 };
    if (sort === "price-desc") sortOption = { price: -1 };
    if (sort === "rating") sortOption = { rating: -1 };

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [foods, totalFoods] = await Promise.all([
      Food.find(query).sort(sortOption).skip(skip).limit(limitNum),
      Food.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: foods.length,
      totalFoods,
      totalPages: Math.ceil(totalFoods / limitNum),
      currentPage: pageNum,
      foods,
    });
  } catch (error) {
    console.error("Error in getAllFoods:", error);
    next(errorHandler(500, "Failed to fetch food items"));
  }
};

// 3. GET SINGLE FOOD BY ID (Public)
export const getSingleFood = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid food ID"));
    }

    const food = await Food.findById(id);

    if (!food) {
      return next(errorHandler(404, "Food item not found"));
    }

    res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    console.error("Error in getSingleFood:", error);
    next(errorHandler(500, "Failed to fetch food item"));
  }
};

// 4. UPDATE FOOD (Admin — replaces Cloudinary image if a new file is uploaded)
export const updateFood = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      removeLocalFile(req.file?.path);
      return next(errorHandler(400, "Invalid food ID"));
    }

    const existingFood = await Food.findById(id);
    if (!existingFood) {
      removeLocalFile(req.file?.path);
      return next(errorHandler(404, "Food item not found"));
    }

    const {
      name,
      category,
      price,
      rating,
      prepTime,
      badge,
      badgeColor,
      description,
      isAvailable,
    } = req.body || {};

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (category !== undefined) updates.category = category;
    if (price !== undefined) updates.price = Number(price);
    if (rating !== undefined) updates.rating = Number(rating);
    if (prepTime !== undefined) updates.prepTime = prepTime.trim();
    if (badge !== undefined) updates.badge = badge.trim();
    if (badgeColor !== undefined) updates.badgeColor = badgeColor.trim();
    if (description !== undefined) updates.description = description.trim();
    if (isAvailable !== undefined) {
      updates.isAvailable = isAvailable === "true" || isAvailable === true;
    }

    // If a new image is uploaded, upload to Cloudinary and delete the old one
    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "hunger_food/foods",
        resource_type: "image",
      });

      removeLocalFile(req.file.path);

      // Delete old image from Cloudinary if public_id exists
      if (existingFood.image?.public_id) {
        await cloudinary.uploader.destroy(existingFood.image.public_id);
      }

      updates.image = {
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      };
    }

    const updatedFood = await Food.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      success: true,
      message: "Food item updated successfully",
      food: updatedFood,
    });
  } catch (error) {
    removeLocalFile(req.file?.path);
    console.error("Error in updateFood:", error);
    next(errorHandler(500, error.message || "Failed to update food item"));
  }
};

// 5. TOGGLE FOOD AVAILABILITY (Admin — quick switch for Out of Stock / Available)
export const toggleFoodAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid food ID"));
    }

    const food = await Food.findById(id);
    if (!food) {
      return next(errorHandler(404, "Food item not found"));
    }

    food.isAvailable = !food.isAvailable;
    await food.save();

    res.status(200).json({
      success: true,
      message: `Food marked as ${food.isAvailable ? "available" : "unavailable"}`,
      food,
    });
  } catch (error) {
    console.error("Error in toggleFoodAvailability:", error);
    next(errorHandler(500, "Failed to update availability"));
  }
};

// 6. DELETE FOOD (Admin — removes both DB record and Cloudinary image)
export const deleteFood = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid food ID"));
    }

    const food = await Food.findById(id);
    if (!food) {
      return next(errorHandler(404, "Food item not found"));
    }

    // Delete image from Cloudinary first
    if (food.image?.public_id) {
      await cloudinary.uploader.destroy(food.image.public_id);
    }

    await Food.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Food item deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteFood:", error);
    next(errorHandler(500, "Failed to delete food item"));
  }
};
