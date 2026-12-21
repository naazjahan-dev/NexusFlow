
$ErrorActionPreference = "Stop"

$file = "backend\controllers\telemetryController.js"
$content = [System.IO.File]::ReadAllText((Resolve-Path $file))

$pattern = '(?s)// Get telemetry readings for a device with pagination\r?\nconst getTelemetry = async \(req, res\) => \{.*?\r?\n\};(?=\r?\n\r?\n// Get analytics summary for a device)'

$newFunction = @'
// Get telemetry readings for a device with pagination and date filtering
const getTelemetry = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { startDate, endDate } = req.query;

    if (!mongoose.Types.ObjectId.isValid(deviceId)) {
      return res.status(400).json({
        message: "Invalid device ID format"
      });
    }

    const device = await Device.findOne({
      _id: deviceId,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    const isValidDate = (value) => {
      if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
      ) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    };

    if (startDate !== undefined && !isValidDate(startDate)) {
      return res.status(400).json({
        message: "Start date must be in YYYY-MM-DD format"
      });
    }

    if (endDate !== undefined && !isValidDate(endDate)) {
      return res.status(400).json({
        message: "End date must be in YYYY-MM-DD format"
      });
    }

    if (
      startDate !== undefined &&
      endDate !== undefined &&
      startDate > endDate
    ) {
      return res.status(400).json({
        message: "Start date cannot be after end date"
      });
    }

    const page = req.query.page === undefined
      ? 1
      : Number(req.query.page);

    const limit = req.query.limit === undefined
      ? 10
      : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        message: "Page must be a positive integer"
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        message: "Limit must be between 1 and 100"
      });
    }

    const filter = {
      device: device._id
    };

    if (startDate !== undefined || endDate !== undefined) {
      filter.recordedAt = {};

      if (startDate !== undefined) {
        filter.recordedAt.$gte = new Date(
          `${startDate}T00:00:00.000Z`
        );
      }

      if (endDate !== undefined) {
        const endLimit = new Date(
          `${endDate}T00:00:00.000Z`
        );

        endLimit.setUTCDate(endLimit.getUTCDate() + 1);
        filter.recordedAt.$lt = endLimit;
      }
    }

    const skip = (page - 1) * limit;

    const totalRecords = await Telemetry.countDocuments(filter);

    const readings = await Telemetry.find(filter)
      .sort({ recordedAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalRecords / limit);

    return res.status(200).json({
      device: device.deviceName,
      filters: {
        startDate: startDate || null,
        endDate: endDate || null
      },
      pagination: {
        currentPage: page,
        totalPages,
        totalRecords,
        limit
      },
      count: readings.length,
      readings
    });

  } catch (error) {
    console.error("Get telemetry error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch telemetry"
    });
  }
};
'@

$regex = [regex]::new($pattern)

if ($regex.Matches($content).Count -ne 1) {
    throw "Function match failed. Original file was not changed."
}

$updated = $regex.Replace(
    $content,
    [System.Text.RegularExpressions.MatchEvaluator]{
        param($match)
        return $newFunction
    },
    1
)

[System.IO.File]::WriteAllText(
    (Resolve-Path $file),
    $updated,
    [System.Text.UTF8Encoding]::new($false)
)

node --check $file
if ($LASTEXITCODE -ne 0) { throw "Syntax check failed" }

git diff --check
if ($LASTEXITCODE -ne 0) { throw "Diff check failed" }

git diff --stat

git add backend/controllers/telemetryController.js

git diff --cached --check
if ($LASTEXITCODE -ne 0) { throw "Staged check failed" }

git commit -m "Day 21: Add date range filtering to telemetry API"
if ($LASTEXITCODE -ne 0) { throw "Commit failed" }

git push origin Harshit
if ($LASTEXITCODE -ne 0) { throw "Push failed" }

git log -1 --oneline
