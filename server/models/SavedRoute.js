const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    order: {
      type: Number,
      required: true,
    },
    index: {
      type: Number,
      required: false,
    },
  },
  { _id: false }
);

const savedRouteSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    mode: {
      type: String,
      enum: ["distance", "time"],
      default: "distance",
    },
    algorithm: {
      type: String,
      required: true,
    },
    totalCost: {
      type: Number,
      required: true,
    },
    totalDistanceKm: {
      type: Number,
      required: true,
    },
    totalDurationMinutes: {
      type: Number,
      required: true,
    },
    baselineCost: {
      type: Number,
      required: true,
    },
    improvementPercent: {
      type: Number,
      required: true,
    },
    dataSource: {
      type: String,
      required: true,
    },
    routeOrder: {
      type: [Number],
      required: true,
    },
    routeCycle: {
      type: [Number],
      required: true,
    },
    routeCoordinates: {
      type: [[Number]],
      required: true,
    },
    geometrySource: {
      type: String,
      required: true,
    },
    legSummaries: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    locations: {
      type: [locationSchema],
      required: true,
    },
    orderedStops: {
      type: [locationSchema],
      required: true,
    },
    computationTimeMs: {
      type: Number,
      required: true,
    },
    statesComputed: {
      type: Number,
      required: true,
    },
    theoreticalStateSpace: {
      type: Number,
      required: true,
    },
    complexity: {
      type: String,
      required: true,
    },
    dpStateDefinition: {
      type: String,
      required: true,
    },
    maxDpCities: {
      type: Number,
      required: true,
    },
    pathSteps: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    stateTablePreview: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    warnings: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SavedRoute", savedRouteSchema);
