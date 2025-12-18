import axios from "axios";

export const updateDoctorStatus = async (
  doctorId: string,
  status: "approved" | "rejected" | "pending"
) => {
  try {
    const response = await axios.patch(
      `/api/admin/doctorStatusChange/${doctorId}`,
      { status }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getDoctors = async () => {
  try {
    const response = await axios.get("/api/doctors");
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getContacts = async (doctorId: string) => {
  try {
    const response = await axios.get(`/api/contacts?userId=${doctorId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getMessages = async (doctorId: string, userId: string) => {
  try {
    const response = await axios.get(
      `/api/messages?doctorId=${doctorId}&userId=${userId}`
    );
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getHomePageData = async () => {
  try {
    const response = await axios.get("/api/home");
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getSpecificDoctor = async (doctorId: String) => {
  try {
    const response = await axios.get(`/api/doctors/${doctorId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const doctorLogin = async (loginPayload: any) => {
  try {
    const response = await axios.post("/api/doctor-login", loginPayload);
    console.log(response.data);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const doctorRegistration = async (formDataToSend: any) => {
  try {
    const response = await axios.post("/api/doctors", formDataToSend, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const changeDoctorProfile = async (doctor: any) => {
  try {
    const response = await axios.put("/api/doctors", doctor);
    return response;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

/// Blog APIs
export const createBlog = async (blogData: any) => {
  try {
    const response = await axios.post("/api/blog", blogData);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getDoctorBlogs = async (doctorId: string) => {
  try {
    const response = await axios.get(`/api/blog?doctorId=${doctorId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getAllBlogs = async () => {
  try {
    const response = await axios.get(`/api/blog`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const editBlog = async (blogId: string, blogData: any) => {
  try {
    const response = await axios.put(`/api/blog/${blogId}`, blogData);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const deleteBlog = async (blogId: string) => {
  try {
    const response = await axios.delete(`/api/blog/${blogId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getBlogItem = async (blogId: string) => {
  try {
    const response = await axios.get(`/api/blog/${blogId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

/// Gallery APIs
export const createDoctorGallery = async (formData: any) => {
  try {
    const response = await axios.post("/api/gallery", formData);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getDoctorGallery = async (doctorId: string) => {
  try {
    const response = await axios.get(`/api/gallery?doctorId=${doctorId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const getDoctorReferral = async (doctorId: string) => {
  try {
    const response = await axios.get(`/api/referral/doctor/${doctorId}`);
    return response;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const updateReferralStatus = async (
  referralId: string,
  status: "accepted" | "rejected",
  doctorId: string
) => {
  try {
    const response = await axios.put(`/api/referral/status/${referralId}`, {
      status,
      doctorId,
    });
    return response.data;
  } catch (error: any) {
    console.error("Error updating referral status:", error);
    throw new Error(
      error.response?.data?.message || "Failed to update referral status"
    );
  }
};

export const getSubscriptions = async () => {
  try {
    const response = await axios.get(`/api/subscription`);
    return response.data;
  } catch (error: any) {
    console.error("Error updating doctor status:", error);
    throw error;
  }
};

export const sendDoctorOtp = async (phone: string) => {
  try {
    const response = await axios.post("/api/doctor-send-otp", {
      phone: phone.replace(/\D/g, ""),
    });
    return response.data.success;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to send OTP");
  }
};

export const verifyDoctorOtp = async (
  phone: string,
  otp: string,
  newPassword?: string
): Promise<boolean> => {
  try {
    const payload: { phone: string; otp: string; newPassword?: string } = {
      phone: phone.replace(/\D/g, ""),
      otp,
    };

    if (newPassword) {
      payload.newPassword = newPassword;
    }

    const response = await axios.post("/api/doctor-verify-otp", payload);
    return response.data.success;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to verify OTP");
  }
};
