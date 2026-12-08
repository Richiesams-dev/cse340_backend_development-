import db from "./db.js";

const addVolunteer = async (userId, projectId) => {
  const query = `
    INSERT INTO public.project_volunteer (user_id, project_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, project_id) DO NOTHING;
  `;

  await db.query(query, [userId, projectId]);

  if (process.env.ENABLE_SQL_LOGGING === "true") {
    console.log(`User ${userId} volunteered for project ${projectId}`);
  }
};

const removeVolunteer = async (userId, projectId) => {
  const query = `
    DELETE FROM public.project_volunteer
    WHERE user_id = $1 AND project_id = $2;
  `;

  await db.query(query, [userId, projectId]);

  if (process.env.ENABLE_SQL_LOGGING === "true") {
    console.log(`User ${userId} removed from project ${projectId}`);
  }
};

const isUserVolunteering = async (userId, projectId) => {
  const query = `
    SELECT 1
    FROM public.project_volunteer
    WHERE user_id = $1 AND project_id = $2;
  `;

  const result = await db.query(query, [userId, projectId]);

  return result.rows.length > 0;
};

const getProjectsByUserId = async (userId) => {
  const query = `
    SELECT p.project_id, p.title, p.location, p.project_date,
           o.name AS organization_name
    FROM public.project_volunteer pv
    JOIN public.project p ON pv.project_id = p.project_id
    JOIN public.organization o ON p.organization_id = o.organization_id
    WHERE pv.user_id = $1
    ORDER BY p.project_date;
  `;

  const result = await db.query(query, [userId]);

  return result.rows;
};

export {
  addVolunteer,
  removeVolunteer,
  isUserVolunteering,
  getProjectsByUserId,
};
