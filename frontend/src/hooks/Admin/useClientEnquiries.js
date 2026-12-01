import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteClientEnquiryService,
  getClientEnquiriesService,
  updateClientEnquiryService,
} from "../../service/Admin/clientEnquiryService";

const clientEnquiryKeys = {
  all: ["adminClientEnquiries"],
  list: (params) => ["adminClientEnquiries", params],
};

export const useClientEnquiries = (params) =>
  useQuery({
    queryKey: clientEnquiryKeys.list(params),
    queryFn: async () => {
      const response = await getClientEnquiriesService(params);
      if (!response?.data?.success) {
        throw new Error(
          response?.data?.message || "Failed to load client enquiries.",
        );
      }
      return response.data.data;
    },
    placeholderData: (previousData) => previousData,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  });

export const useUpdateClientEnquiry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ enquiryId, status }) => {
      const response = await updateClientEnquiryService(enquiryId, { status });
      if (!response?.data?.success) {
        throw new Error(response?.data?.message || "Failed to update enquiry.");
      }
      return response.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: clientEnquiryKeys.all }),
  });
};

export const useDeleteClientEnquiry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enquiryId) => {
      const response = await deleteClientEnquiryService(enquiryId);
      if (!response?.data?.success) {
        throw new Error(response?.data?.message || "Failed to delete enquiry.");
      }
      return response.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: clientEnquiryKeys.all }),
  });
};
